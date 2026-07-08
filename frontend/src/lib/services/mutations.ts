import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import type { AuthUser } from "@/types";

interface SendOtpPayload {
  mobile: string;
}

interface SendOtpResponse {
  message: string;
  code?: string;
}

interface CheckOtpPayload {
  mobile: string;
  code: string;
}

interface CheckOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export function useSendOtp() {
  return useMutation({
    mutationFn: (data: SendOtpPayload) =>
      apiClient.post<SendOtpResponse>("/auth/send-otp", data),
  });
}

export function useCheckOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CheckOtpPayload) =>
      apiClient.post<CheckOtpResponse>("/auth/check-otp", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-data"] });
    },
  });
}
