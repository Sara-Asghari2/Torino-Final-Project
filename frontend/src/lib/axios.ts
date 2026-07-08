import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { tokenStorage } from "./tokenStorage";
import { getApiBaseUrl, SERVER_API_URL } from "./apiConfig";

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: { "Content-Type": "application/json" },
});

async function getNewTokens() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await axios.post<{ accessToken: string }>(
      `${SERVER_API_URL}/auth/refresh-token`,
      { refreshToken }
    );
    return response;
  } catch {
    return null;
  }
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const status = error.response?.status;
    if (
      !originalRequest ||
      originalRequest._retry ||
      (status !== 401 && status !== 403)
    ) {
      return Promise.reject(error.response?.data ?? error);
    }

    originalRequest._retry = true;

    const refreshed = await getNewTokens();
    if (refreshed?.status === 200) {
      tokenStorage.setAccessToken(refreshed.data.accessToken);
      originalRequest.headers.Authorization = `Bearer ${refreshed.data.accessToken}`;
      return apiClient(originalRequest);
    }

    tokenStorage.clear();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("turino:logout"));
    }

    return Promise.reject(error.response?.data ?? error);
  }
);

export { SERVER_API_URL as API_URL };
