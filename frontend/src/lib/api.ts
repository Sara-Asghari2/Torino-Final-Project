import { apiClient } from "./axios";
import type {
  AuthUser,
  OrderPayload,
  Tour,
  TourFilters,
  Transaction,
  UserProfile,
} from "@/types";

export const authApi = {
  sendOtp: (mobile: string) =>
    apiClient.post<{ message: string; code?: string }>("/auth/send-otp", {
      mobile,
    }),

  checkOtp: (mobile: string, code: string) =>
    apiClient.post<{
      accessToken: string;
      refreshToken: string;
      user: AuthUser;
    }>("/auth/check-otp", { mobile, code }),
};

export const tourApi = {
  getAll: (filters?: TourFilters) =>
    apiClient.get<Tour[]>("/tour", { params: filters }),

  getById: (id: string) => apiClient.get<Tour>(`/tour/${id}`),
};

export const userApi = {
  getProfile: () => apiClient.get<UserProfile>("/user/profile"),

  updateProfile: (data: Partial<UserProfile>) =>
    apiClient.put<{ message: string; user: UserProfile }>(
      "/user/profile",
      data
    ),

  getTours: () => apiClient.get<Tour[]>("/user/tours"),

  getTransactions: () => apiClient.get<Transaction[]>("/user/transactions"),
};

export const basketApi = {
  get: () => apiClient.get<Tour>("/basket"),

  add: (tourId: string) => apiClient.put(`/basket/${tourId}`, {}),
};

export const orderApi = {
  create: (data: OrderPayload) =>
    apiClient.post<{ message: string }>("/order", data),
};

export async function fetchToursServer(filters?: TourFilters): Promise<Tour[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6500";
  const params = new URLSearchParams();
  if (filters?.originId) params.set("originId", filters.originId);
  if (filters?.destinationId) params.set("destinationId", filters.destinationId);
  if (filters?.startDate) params.set("startDate", filters.startDate);
  if (filters?.endDate) params.set("endDate", filters.endDate);

  const query = params.toString();
  const url = `${API_URL}/tour${query ? `?${query}` : ""}`;

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function fetchTourServer(id: string): Promise<Tour | null> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6500";
  try {
    const res = await fetch(`${API_URL}/tour/${id}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}
