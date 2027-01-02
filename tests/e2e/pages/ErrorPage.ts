import type { Locator, Page } from "@playwright/test";

export class ErrorPage {
  readonly heading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole("heading", {
      name: "障害発生",
      exact: true,
    });
  }
}
