"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetUserData } from "@/lib/services/queries";
import { tokenStorage } from "@/lib/tokenStorage";
import type { AuthUser, UserProfile } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string, user: AuthUser) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  showLoginModal: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    setHasToken(!!tokenStorage.getAccessToken());
    setBootstrapped(true);
  }, []);

  const { data: profile, isPending, refetch } = useGetUserData(hasToken);

  useEffect(() => {
    const onLogout = () => {
      setHasToken(false);
      queryClient.removeQueries({ queryKey: ["user-data"] });
    };
    window.addEventListener("turino:logout", onLogout);
    return () => window.removeEventListener("turino:logout", onLogout);
  }, [queryClient]);

  const user = useMemo<AuthUser | null>(() => {
    if (!profile) return tokenStorage.getUser();
    return {
      id: profile.id,
      mobile: profile.mobile,
      firstName: profile.firstName,
      lastName: profile.lastName,
    };
  }, [profile]);

  const login = useCallback(
    (accessToken: string, refreshToken: string, authUser: AuthUser) => {
      tokenStorage.setTokens(accessToken, refreshToken, authUser);
      setHasToken(true);
      setShowLoginModal(false);
      void queryClient.invalidateQueries({ queryKey: ["user-data"] });
    },
    [queryClient]
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setHasToken(false);
    queryClient.removeQueries({ queryKey: ["user-data"] });
  }, [queryClient]);

  const refreshProfile = useCallback(async () => {
    if (!tokenStorage.getAccessToken()) return;
    await refetch();
  }, [refetch]);

  const value = useMemo(
    () => ({
      user,
      profile: profile ?? null,
      isAuthenticated: bootstrapped && !!profile && hasToken,
      isLoading: !bootstrapped || (hasToken && isPending),
      login,
      logout,
      refreshProfile,
      showLoginModal,
      openLoginModal: () => setShowLoginModal(true),
      closeLoginModal: () => setShowLoginModal(false),
    }),
    [
      user,
      profile,
      hasToken,
      bootstrapped,
      isPending,
      login,
      logout,
      refreshProfile,
      showLoginModal,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
