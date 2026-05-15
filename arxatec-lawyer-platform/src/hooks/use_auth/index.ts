import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "@/services";
import { useUserStore } from "@/store";
import type { User } from "@/types";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export const useAuth = () => {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH)
      : null;

  const userLocalStorage =
    typeof window !== "undefined"
      ? JSON.parse(
          window.localStorage.getItem(LOCAL_STORAGE_KEYS.USER_AUTH) || "null"
        )
      : null;

  const userStore = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const deleteUser = useUserStore((s) => s.deleteUser);

  useEffect(() => {
    if (token && userLocalStorage && !userStore) {
      setUser(userLocalStorage);
    }
  }, [token, userLocalStorage, userStore, setUser]);

  const hasInconsistentState = !token && userLocalStorage;

  const queryEnabled = !!token && !userLocalStorage;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
    enabled: queryEnabled,
    retry: false,
  });

  useEffect(() => {
    if (data && !userLocalStorage) {
      const {
        id,
        first_name,
        last_name,
        email,
        creation_timestamp,
        profile_image,
        onboarding_completed,
        has_seen_demo,
      } = data;
      const userData = {
        id,
        name: `${first_name} ${last_name}`,
        email,
        creation_timestamp,
        profile_image,
        onboarding_completed,
        has_seen_demo,
      };
      setUser(userData);
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.USER_AUTH,
        JSON.stringify(userData)
      );
    }
  }, [data, userLocalStorage, setUser]);

  if (hasInconsistentState) {
    return {
      token: null,
      user: null,
      isPending: false,
      isError: true,
      error: new Error("Estado inconsistente: usuario sin token"),
    };
  }

  const currentUser: User | null =
    userLocalStorage || userStore || data || null;

  const logout = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AUTH);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TEMPORARY_EMAIL);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TEMPORARY_EMAIL_RESET);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.ONBOARDING_COMPLETED);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.THEME_MODE);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.DEMO_COMPLETED);
    deleteUser();
  };

  return {
    token,
    user: currentUser,
    isPending: isLoading,
    isError,
    error,
    logout,
    setUser,
  };
};
