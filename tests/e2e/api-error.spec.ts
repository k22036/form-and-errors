import { errors } from "@playwright/test";
import { errorDefinitions } from "@/lib/constants/errors";
import { expect, test } from "./fixtures/test";

test.describe("API Error Tests", () => {
  for (const errorDef of errorDefinitions) {
    test(`should return error for status ${errorDef.status}`, async ({
      page,
      homePage,
    }) => {
      await homePage.goto();
      const [response] = await Promise.all([
        page.waitForResponse(
          (response) =>
            response.request().isNavigationRequest() &&
            new URL(response.url()).pathname === "/api/error",
        ),
        homePage.openApiError(errorDef.status),
      ]);

      expect(response.status()).toBe(errorDef.status);
      await expect(page).toHaveURL(`/api/error?status=${errorDef.status}`);

      await expect(page.getByText(errorDef.error)).toBeVisible();
      await expect(page.getByText(errorDef.message)).toBeVisible();
    });
  }
});

test("API links do not send requests before activation", async ({
  page,
  homePage,
}) => {
  const apiRequests: string[] = [];

  // Intercept API calls so a regression cannot start the real 60-second timeout.
  await page.route("**/api/**", async (route) => {
    apiRequests.push(new URL(route.request().url()).pathname);
    await route.fulfill({ json: { message: "Timeout completed" } });
  });

  await homePage.goto();
  await expect(homePage.apiLinks).toHaveCount(errorDefinitions.length + 1);
  await homePage.hoverApiLinks();

  // Observe the absence of deferred prefetch requests, including those
  // collected before the observation window.
  await expect(
    page.waitForRequest("**/api/**", { timeout: 1000 }),
  ).rejects.toThrow(errors.TimeoutError);
  expect(apiRequests).toEqual([]);

  const [request] = await Promise.all([
    page.waitForRequest("**/api/timeout"),
    homePage.openApiTimeout(),
  ]);
  expect(request.isNavigationRequest()).toBe(true);
  await expect(page).toHaveURL("/api/timeout");
  expect(apiRequests).toEqual(["/api/timeout"]);
});
