import { validInquiry } from "./fixtures/formData";
import { expect, test } from "./fixtures/test";

test.describe("Form Success Tests", () => {
  test.afterEach(({ consoleErrors }) => {
    expect(consoleErrors).toEqual([]);
  });

  for (const redirect of [undefined, false]) {
    const path =
      redirect === undefined ? "/form/success" : "/form/success?redirect=false";

    test(`should work ${path}`, async ({
      page,
      homePage,
      inquiryForm,
      resultPage,
    }) => {
      await homePage.goto();
      await homePage.openForm("success", redirect);
      await expect(page).toHaveURL(path);
      await inquiryForm.fill(validInquiry);
      await inquiryForm.submit();

      await expect(inquiryForm.successMessage).toBeVisible();
      await expect(page).toHaveURL(path);
      await expect(resultPage.returnToTopLink).not.toBeVisible();
    });
  }

  test("should work /form/success?redirect=true", async ({
    page,
    homePage,
    inquiryForm,
    resultPage,
  }) => {
    await homePage.goto();
    await homePage.openForm("success", true);
    await inquiryForm.fill(validInquiry);
    await inquiryForm.submit();

    await expect(page).toHaveURL("/form/success/done");
    await expect(resultPage.successHeading).toBeVisible();
    await expect(resultPage.returnToTopLink).toBeVisible();

    await resultPage.returnToTop();
    await expect(page).toHaveURL("/");
  });

  test("should work /form/success?header=テストフォーム", async ({
    page,
    inquiryForm,
  }) => {
    const header = "テストフォーム";
    await page.goto(`/form/success?header=${encodeURIComponent(header)}`);

    await expect(inquiryForm.header(header)).toBeVisible();
  });
});
