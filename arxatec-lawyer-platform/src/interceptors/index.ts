import axios, { type AxiosError } from "axios";
import { API_URL, API_URL_CLIENT } from "@/config";
import type { Response } from "@/types";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { ROUTES } from "@/routes/routes";

export const axiosInstance = axios.create({
  baseURL: API_URL,
});

export const clientAxiosInstance = axios.create({
  baseURL: API_URL_CLIENT,
});

axiosInstance.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiError extends Error {
  status?: number;
  plan_limit_code?: string;
}

axiosInstance.interceptors.response.use(
  (response) => response,

  (error: AxiosError<Response<unknown>>) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);

      if (token) {
        localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
        localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AUTH);
        localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);

        if (!window.location.pathname.includes(ROUTES.Auth.Login)) {
          window.location.href = ROUTES.Auth.Login;
        }
      }
    }

    const message = error.response?.data.description || error.message;
    const apiError: ApiError = new Error(message);
    apiError.status = error.response?.status;
    apiError.plan_limit_code = error.response?.data.meta?.code;
    return Promise.reject(apiError);
  }
);
