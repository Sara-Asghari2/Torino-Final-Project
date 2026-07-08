import type { AuthUser } from "@/types";
import { getCookie, setCookie } from "./cookie";

const ACCESS_KEY = "accessToken";
const REFRESH_KEY = "refreshToken";
const USER_KEY = "turino_user";

export const tokenStorage = {
  getAccessToken(): string | null {
    return getCookie(ACCESS_KEY) ?? null;
  },

  getRefreshToken(): string | null {
    return getCookie(REFRESH_KEY) ?? null;
  },

  getUser(): AuthUser | null {
    const raw = getCookie(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(decodeURIComponent(raw)) as AuthUser;
    } catch {
      return null;
    }
  },

  setTokens(accessToken: string, refreshToken: string, user: AuthUser) {
    setCookie(ACCESS_KEY, accessToken, 30);
    setCookie(REFRESH_KEY, refreshToken, 360);
    setCookie(USER_KEY, encodeURIComponent(JSON.stringify(user)), 30);
  },

  setAccessToken(accessToken: string) {
    setCookie(ACCESS_KEY, accessToken, 30);
  },

  clear() {
    setCookie(ACCESS_KEY, "", 0);
    setCookie(REFRESH_KEY, "", 0);
    setCookie(USER_KEY, "", 0);
  },
};
