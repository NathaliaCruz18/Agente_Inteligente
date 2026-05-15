import { test, expect } from "@playwright/test";

test.describe("Login Feature E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ingresar");
  });

  test("should complete a successful login flow", async ({ page }) => {
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            token: "fake-token",
            user: { id: "1", first_name: "Test", email: "user@example.com" },
          },
        }),
      });
    });

    await page.locator('input[name="email"]').fill("user@example.com");
    await page.locator('input[name="password"]').fill("password123");

    // Click the button to login
    await page.getByRole("button", { name: /^ingresar$/i }).click();

    // After success, it should navigate to the root or a dashboard
    // We wait for the URL to verify redirection
    await expect(page).toHaveURL("/", { timeout: 10000 });
  });

  test("should show validation errors with empty submission", async ({
    page,
  }) => {
    // Click to submit the empty form
    await page.getByRole("button", { name: /^ingresar$/i }).click();

    // Wait for validation messages
    await expect(
      page.getByText(/el correo electrónico no es válido/i),
    ).toBeVisible();
    await expect(
      page.getByText(/la contraseña debe tener al menos 8 caracteres/i),
    ).toBeVisible();
  });
});
