import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import OAuthCallbackPage from "../../../pages/index";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { toast } from "sonner";
import * as services from "../../../services";

// Mocks
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockSetUser = vi.fn();
vi.mock("@/store", () => ({
  useUserStore: () => mockSetUser,
}));

vi.mock("../../../services", () => ({
  getOAuthCallback: vi.fn(),
}));

// Set up React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>{children}</BrowserRouter>
  </QueryClientProvider>
);

describe("OAuthCallbackPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();

    const store: Record<string, string> = {};
    Object.defineProperty(window, "localStorage", {
      value: {
        getItem: vi.fn((key: string) => store[key] || null),
        setItem: vi.fn((key: string, value: string) => {
          store[key] = value.toString();
        }),
        clear: vi.fn(() => {
          for (const key in store) delete store[key];
        }),
      },
      writable: true,
    });
  });

  const mockOAuthResponse = {
    token: "fake-oauth-token",
    user: {
      id: "1",
      first_name: "John",
      last_name: "Doe",
      email: "john@example.com",
      creation_timestamp: new Date("2023-01-01T00:00:00Z"),
      profile_image: null,
      onboarding_completed: true,
    },
  };

  it("should render loader by default while loading", () => {
    (
      services.getOAuthCallback as unknown as ReturnType<typeof vi.fn>
    ).mockImplementation(() => new Promise(() => {})); // Never resolves
    render(<OAuthCallbackPage />, { wrapper: RouterWrapper });

    // Check LoaderSplash renders INITIAL_PHRASE
    expect(
      screen.getByText(/estamos cargando la aplicación/i)
    ).toBeInTheDocument();
  });

  it("should handle successful oauth login and redirect to root", async () => {
    (
      services.getOAuthCallback as unknown as ReturnType<typeof vi.fn>
    ).mockResolvedValueOnce(mockOAuthResponse);

    render(<OAuthCallbackPage />, { wrapper: RouterWrapper });

    await waitFor(() => {
      // should set tokens to localStorage
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH)).toBe(
        "fake-oauth-token"
      );
      expect(
        window.localStorage.getItem(LOCAL_STORAGE_KEYS.USER_AUTH)
      ).toBeTruthy();

      // should call user store
      expect(mockSetUser).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "1",
          email: "john@example.com",
          name: "John Doe",
        })
      );

      // should navigate to root
      expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
    });
  });

  it("should handle error during oauth login and redirect to login", async () => {
    (
      services.getOAuthCallback as unknown as ReturnType<typeof vi.fn>
    ).mockRejectedValueOnce(new Error("Failed"));

    render(<OAuthCallbackPage />, { wrapper: RouterWrapper });

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Error al iniciar sesión con Google"
      );
      expect(mockNavigate).toHaveBeenCalledWith("/ingresar");
    });
  });
});
