import { describe, it, expect, vi, type Mock } from "vitest";
import { login } from "../../../services";
import { axiosInstance } from "@/interceptors";

vi.mock("@/interceptors", () => ({
  axiosInstance: {
    post: vi.fn(),
  },
}));

describe("Login Service", () => {
  it("should return the data when login is successful", async () => {
    const mockRequest = {
      email: "test@example.com",
      password: "password123",
    };

    const mockResponse = {
      token: "fake-jwt-token",
      user: {
        id: "1",
        first_name: "Juan",
        last_name: "Pérez",
        email: "test@example.com",
      },
    };

    (axiosInstance.post as unknown as Mock).mockResolvedValue({
      data: { data: mockResponse },
    });

    const result = await login(mockRequest);

    expect(axiosInstance.post).toHaveBeenCalledWith("/auth/login", mockRequest);
    expect(result).toEqual(mockResponse);
  });

  it("should throw an error if no user data is returned", async () => {
    const mockRequest = {
      email: "test@example.com",
      password: "password123",
    };

    (axiosInstance.post as unknown as Mock).mockResolvedValue({
      data: { data: null },
    });

    await expect(login(mockRequest)).rejects.toThrow(
      "No se pudo obtener el token",
    );
  });
});
