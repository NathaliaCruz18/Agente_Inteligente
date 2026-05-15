import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { getTheme } from "@/services";
import type { Theme } from "@/types";
import { Theme as ThemeEnum } from "@/types";

type ReturnType = {
  theme: Theme;
  isDarkMode: boolean;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
};

const getSystemPreference = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

const getStoredThemeMode = (): Theme | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME_MODE);
  if (
    stored === ThemeEnum.DARK ||
    stored === ThemeEnum.LIGHT ||
    stored === ThemeEnum.SYSTEM
  ) {
    return stored as Theme;
  }
  return null;
};

const applyTheme = (mode: Theme): boolean => {
  const htmlElement =
    typeof document !== "undefined" ? document.documentElement : null;
  if (!htmlElement) return false;

  let shouldBeDark = false;

  if (mode === ThemeEnum.DARK) {
    shouldBeDark = true;
  } else if (mode === ThemeEnum.LIGHT) {
    shouldBeDark = false;
  } else {
    shouldBeDark = getSystemPreference();
  }

  if (shouldBeDark) {
    htmlElement.classList.add(ThemeEnum.DARK);
  } else {
    htmlElement.classList.remove(ThemeEnum.DARK);
  }

  syncFaviconHref(shouldBeDark);

  return shouldBeDark;
};

const syncFaviconHref = (isDark: boolean): void => {
  if (typeof document === "undefined") return;
  const link = document.getElementById("app-favicon");
  if (!(link instanceof HTMLLinkElement)) return;
  link.href = isDark ? "/favicon_dark.svg" : "/favicon.svg";
};

export const useDarkmode = (): ReturnType => {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH)
      : null;

  const storedTheme = getStoredThemeMode();

  const queryEnabled = !!token;

  const {
    data: themeData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["theme"],
    queryFn: () => getTheme(),
    enabled: queryEnabled,
    retry: false,
  });

  const theme: Theme = isError
    ? ThemeEnum.SYSTEM
    : themeData?.theme ?? storedTheme ?? ThemeEnum.SYSTEM;

  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const shouldBeDark = applyTheme(theme);
    setIsDarkMode(shouldBeDark);

    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_KEYS.THEME_MODE, theme);
    }
  }, [theme]);

  useEffect(() => {
    if (theme !== ThemeEnum.SYSTEM) return;
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      const shouldBeDark = applyTheme(ThemeEnum.SYSTEM);
      setIsDarkMode(shouldBeDark);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  return {
    theme,
    isDarkMode,
    isPending: isLoading,
    isError,
    error: error instanceof Error ? error : null,
  };
};
