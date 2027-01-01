import { errors, expect, test } from "@playwright/test";
import { errorDefinitions } from "@/lib/constants/errors";

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach("screenshot", {
      body: screenshot,
      contentType: "image/png",
    });
  }
});

test.describe("API Error Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  for (const errorDef of errorDefinitions) {
    test(`should return error for status ${errorDef.status}`, async ({
      page,
    }) => {
      const card = page.getByRole("link", {
        name: `/api/error?status=${errorDef.status}`,
      });
      const [response] = await Promise.all([
        page.waitForResponse(
          (response) =>
            response.request().isNavigationRequest() &&
            new URL(response.url()).pathname === "/api/error",
        ),
        card.click(),
      ]);

      expect(response.status()).toBe(errorDef.status);
      await expect(page).toHaveURL(`/api/error?status=${errorDef.status}`);

      await expect(page.getByText(errorDef.error)).toBeVisible();
      await expect(page.getByText(errorDef.message)).toBeVisible();
    });
  }
});

test("API links do not send requests before activation", async ({ page }) => {
  const apiRequests: string[] = [];

  // Intercept API calls so a regression cannot start the real 60-second timeout.
  await page.route("**/api/**", async (route) => {
    apiRequests.push(new URL(route.request().url()).pathname);
    await route.fulfill({ json: { message: "Timeout completed" } });
  });

  await page.goto("/");
  const apiLinks = page.getByRole("link", { name: /\/api\/(error|timeout)/ });
  await expect(apiLinks).toHaveCount(errorDefinitions.length + 1);

  for (const link of await apiLinks.all()) {
    await link.scrollIntoViewIfNeeded();
    await link.hover();
  }

  // Observe the absence of deferred prefetch requests, including those
  // collected before the observation window.
  await expect(
    page.waitForRequest("**/api/**", { timeout: 1000 }),
  ).rejects.toThrow(errors.TimeoutError);
  expect(apiRequests).toEqual([]);

  const timeoutLink = page.getByRole("link", { name: /\/api\/timeout/ });
  const [request] = await Promise.all([
    page.waitForRequest("**/api/timeout"),
    timeoutLink.click(),
  ]);
  expect(request.isNavigationRequest()).toBe(true);
  await expect(page).toHaveURL("/api/timeout");
  expect(apiRequests).toEqual(["/api/timeout"]);
});
