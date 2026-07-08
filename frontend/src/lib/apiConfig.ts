export const SERVER_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6500";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "/api-proxy";
  }
  return SERVER_API_URL;
}
