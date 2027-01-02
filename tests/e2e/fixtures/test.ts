import { test as base, type ConsoleMessage } from "@playwright/test";
import { InquiryForm } from "../components/InquiryForm";
import { ErrorPage } from "../pages/ErrorPage";
import { HomePage } from "../pages/HomePage";
import { ResultPage } from "../pages/ResultPage";

type Fixtures = {
  homePage: HomePage;
  inquiryForm: InquiryForm;
  resultPage: ResultPage;
  errorPage: ErrorPage;
  consoleErrors: string[];
};

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  inquiryForm: async ({ page }, use) => {
    await use(new InquiryForm(page));
  },
  resultPage: async ({ page }, use) => {
    await use(new ResultPage(page));
  },
  errorPage: async ({ page }, use) => {
    await use(new ErrorPage(page));
  },
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      const onConsole = (message: ConsoleMessage) => {
        if (message.type() === "error") errors.push(message.text());
      };

      page.on("console", onConsole);
      try {
        await use(errors);
      } finally {
        page.off("console", onConsole);
      }
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
