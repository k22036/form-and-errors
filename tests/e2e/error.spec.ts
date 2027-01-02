import { expect, test } from "./fixtures/test";

test.describe("Error Tests", () => {
  test("should work /error", async ({ homePage, errorPage }) => {
    await homePage.goto();
    await homePage.openErrorPage();

    await expect(errorPage.heading).toBeVisible();
  });
});
