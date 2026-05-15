import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { getOAuthCallback } from "../../../services";
import { axiosInstance } from "@/interceptors";
import type { OAuthCallbackResponse } from "../../../types";
import type { Response } from "@/types";

vi.mock("@/interceptors", () => ({
  axiosInstance: {
    get: vi.fn(),
  },
}));

describe("OAuthCallback Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockOAuthResponse: OAuthCallbackResponse = {
    token: "fake-google-jwt-token",
    user: {
      id: "1",
      first_name: "John",
      last_name: "Doe",
      email: "john@example.com",
      creation_timestamp: new Date("2023-01-01T00:00:00Z"),
      profile_image: "https://example.com/avatar.png",
      onboarding_completed: true,
      phone: "123456789",
      birth_date: "1990-01-01",
      gender: "male",
      status: "active",
    },
  };

  const mockSuccessResponse: Response<OAuthCallbackResponse> = {
    status: 200,
    message: "OK",
    description: "Success",
    timestamp: "2023-01-01T00:00:00Z",
    path: "/auth/login/google/me",
    data: mockOAuthResponse,
  };

  it("should return the data when oauth callback is successful", async () => {
    (axiosInstance.get as unknown as Mock).mockResolvedValue({
      data: mockSuccessResponse,
    });

    const result = await getOAuthCallback({ provider: "google" });

    expect(axiosInstance.get).toHaveBeenCalledWith("/auth/login/google/me", {
      withCredentials: true,
    });
    expect(result).toEqual(mockOAuthResponse);
  });

  it("should throw an error when profile data is not available", async () => {
    (axiosInstance.get as unknown as Mock).mockResolvedValue({
      data: { ...mockSuccessResponse, data: null },
    });

    await expect(getOAuthCallback({ provider: "google" })).rejects.toThrow(
      "No se pudo obtener el perfil"
    );
  });

  it("should throw an error on network error", async () => {
    const networkError = new Error("Network Error");
    (axiosInstance.get as unknown as Mock).mockRejectedValue(networkError);

    await expect(getOAuthCallback({ provider: "google" })).rejects.toThrow(
      "Network Error"
    );
  });
});
