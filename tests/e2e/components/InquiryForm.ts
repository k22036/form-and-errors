import type { Locator, Page } from "@playwright/test";
import type { InquiryFormValues } from "@/lib/types/form";

export class InquiryForm {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly inquiryInput: Locator;
  readonly successMessage: Locator;
  readonly failureMessage: Locator;
  private readonly root: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    this.root = page.locator("form");
    this.nameInput = this.root.getByLabel("名前", { exact: true });
    this.emailInput = this.root.getByLabel("メールアドレス", { exact: true });
    this.inquiryInput = this.root.getByLabel("お問い合わせ内容", {
      exact: true,
    });
    this.submitButton = this.root.getByRole("button", {
      name: "送信",
      exact: true,
    });
    this.successMessage = this.root.getByText("送信が完了しました。", {
      exact: true,
    });
    this.failureMessage = this.root.getByText("送信に失敗しました。", {
      exact: true,
    });
  }

  header(text: string) {
    return this.root.getByText(text, { exact: true });
  }

  async fill(values: InquiryFormValues) {
    await this.nameInput.fill(values.name);
    await this.emailInput.fill(values.email);
    await this.inquiryInput.fill(values.inquiry);
  }

  async submit() {
    await this.submitButton.click();
  }
}
