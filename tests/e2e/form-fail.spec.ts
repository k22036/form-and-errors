import { validInquiry } from "./fixtures/formData";
import { expect, test } from "./fixtures/test";

test.describe("Form Fail Tests", () => {
  for (const redirect of [undefined, false]) {
    const path =
      redirect === undefined ? "/form/fail" : "/form/fail?redirect=false";

    test(`should work ${path}`, async ({
      page,
      homePage,
      inquiryForm,
      resultPage,
    }) => {
      await homePage.goto();
      await homePage.openForm("fail", redirect);
      await expect(page).toHaveURL(path);
      await inquiryForm.fill(validInquiry);
      await inquiryForm.submit();

      await expect(inquiryForm.failureMessage).toBeVisible();
      await expect(page).toHaveURL(path);
      await expect(resultPage.returnToTopLink).not.toBeVisible();
    });
  }

  test("should work /form/fail?redirect=true", async ({
    page,
    homePage,
    inquiryForm,
    resultPage,
    consoleErrors,
  }) => {
    await homePage.goto();
    await homePage.openForm("fail", true);
    await inquiryForm.fill(validInquiry);
    await inquiryForm.submit();

    await expect(page).toHaveURL("/form/fail/done");
    await expect(resultPage.failureHeading).toBeVisible();
    await expect(resultPage.returnToTopLink).toBeVisible();

    await resultPage.returnToTop();
    await expect(page).toHaveURL("/");
    expect(consoleErrors).toEqual([]);
  });
});
