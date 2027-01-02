import type { Locator, Page } from "@playwright/test";

type FormKind = "success" | "fail";

export class HomePage {
  readonly apiLinks: Locator;
  private readonly timeoutLink: Locator;
  private readonly errorPageLink: Locator;

  constructor(private readonly page: Page) {
    this.apiLinks = page.getByRole("link", {
      name: /\/api\/(error|timeout)/,
    });
    this.timeoutLink = page.getByRole("link", { name: /\/api\/timeout/ });
    this.errorPageLink = page.getByRole("link", { name: "障害ページ /error" });
  }

  async goto() {
    await this.page.goto("/");
  }

  async openForm(kind: FormKind, redirect?: boolean) {
    const path = `/form/${kind}`;
    const href = redirect === undefined ? path : `${path}?redirect=${redirect}`;
    const name =
      redirect === undefined
        ? `フォーム（${kind === "success" ? "成功" : "失敗"}） ${path}`
        : href;

    await this.page.getByRole("link", { name }).click();
    await this.page.waitForURL(href);
  }

  async openErrorPage() {
    await this.errorPageLink.click();
  }

  async openApiError(status: number) {
    await this.page
      .getByRole("link", { name: `/api/error?status=${status}` })
      .click();
  }

  async openApiTimeout() {
    await this.timeoutLink.click();
  }

  async hoverApiLinks() {
    for (const link of await this.apiLinks.all()) {
      await link.scrollIntoViewIfNeeded();
      await link.hover();
    }
  }
}
