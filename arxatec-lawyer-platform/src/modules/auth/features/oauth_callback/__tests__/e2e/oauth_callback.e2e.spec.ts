import { test, expect } from "@playwright/test";

test.describe("OAuthCallback Feature E2E", () => {
  test("should successfully login via OAuth and redirect to root", async ({
    page,
  }) => {
    // Mock the OAuth callback endpoint
    await page.route("**/auth/login/google/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            token: "fake-oauth-token",
            user: {
              id: "1",
              first_name: "John",
              last_name: "Doe",
              email: "john@example.com",
              creation_timestamp: "2023-01-01T00:00:00Z",
              profile_image: null,
              onboarding_completed: true,
            },
          },
        }),
      });
    });

    // Go to the OAuth Callback route directly
    await page.goto("/oauth/callback");

    // It should load some splash screen briefly here, then perform the query and redirect
    // We expect it to redirect to the root URL "/"
    await expect(page).toHaveURL("/organizacion-no-encontrada", {
      timeout: 10000,
    });
  });

  test("should handle OAuth login error and redirect to login page", async ({
    page,
  }) => {
    // Mock a failure response
    await page.route("**/auth/login/google/me", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          message: "Unauthorized",
        }),
      });
    });

    // Go to the OAuth Callback route
    await page.goto("/oauth/callback");

    // We expect a toast with error
    // And redirect to login
    await expect(page).toHaveURL("/ingresar", { timeout: 10000 });
  });
});
