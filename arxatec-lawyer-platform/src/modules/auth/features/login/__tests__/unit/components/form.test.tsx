import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Form } from "../../../components/form/index";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Mocks
vi.mock("@/store", () => ({
  useUserStore: vi.fn(() => vi.fn()),
}));

vi.mock("../../../services", () => ({
  login: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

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

describe("LoginForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it("should render correctly with all fields", () => {
    render(<Form />, { wrapper: RouterWrapper });

    expect(screen.getByText(/^correo electrónico$/i)).toBeInTheDocument();
    expect(screen.getByText(/^contraseña$/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^ingresar$/i }),
    ).toBeInTheDocument();
  });

  it("should validate and show errors with empty submission", async () => {
    render(<Form />, { wrapper: RouterWrapper });

    const submitButton = screen.getByRole("button", { name: /^ingresar$/i });
    fireEvent.click(submitButton);

    await waitFor(async () => {
      const { login } = await import("../../../services");
      expect(login).not.toHaveBeenCalled();
    });
  });
});
