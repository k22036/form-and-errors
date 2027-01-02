import type { Locator, Page } from "@playwright/test";

export class ResultPage {
  readonly successHeading: Locator;
  readonly failureHeading: Locator;
  readonly returnToTopLink: Locator;

  constructor(page: Page) {
    this.successHeading = page.getByRole("heading", {
      name: "送信が完了しました",
      exact: true,
    });
    this.failureHeading = page.getByRole("heading", {
      name: "送信に失敗しました",
      exact: true,
    });
    this.returnToTopLink = page.getByRole("link", {
      name: "トップへ戻る",
      exact: true,
    });
  }

  async returnToTop() {
    await this.returnToTopLink.click();
  }
}
