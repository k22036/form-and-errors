import { describe, expect, test, vi } from "bun:test";
import "@testing-library/jest-dom";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import BaseForm from "@/components/form/BaseForm";

const formValues = {
  name: "山田太郎",
  email: "taro@example.com",
  inquiry: "お問い合わせ内容です",
};

const fillForm = () => {
  fireEvent.change(screen.getByLabelText("名前"), {
    target: { value: formValues.name },
  });
  fireEvent.change(screen.getByLabelText("メールアドレス"), {
    target: { value: formValues.email },
  });
  fireEvent.change(screen.getByLabelText("お問い合わせ内容"), {
    target: { value: formValues.inquiry },
  });
};

const submitForm = () => {
  fireEvent.click(screen.getByRole("button", { name: "送信" }));
};

const expectFormValues = (values: typeof formValues) => {
  expect(screen.getByLabelText("名前")).toHaveValue(values.name);
  expect(screen.getByLabelText("メールアドレス")).toHaveValue(values.email);
  expect(screen.getByLabelText("お問い合わせ内容")).toHaveValue(values.inquiry);
};

const expectNoSubmitResult = () => {
  expect(screen.queryByText("送信が完了しました。")).not.toBeInTheDocument();
  expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
};

describe("BaseForm", () => {
  test("should render form header", () => {
    const headerText = "テストフォーム";
    render(<BaseForm headerText={headerText} />);

    expect(screen.getByText(headerText)).toBeInTheDocument();
  });

  test("should show the success result and reset inputs only after submission completes", async () => {
    const submission = Promise.withResolvers<void>();
    const mockSubmit = vi.fn().mockReturnValue(submission.promise);
    render(<BaseForm submitHandler={mockSubmit} />);

    expectNoSubmitResult();

    fillForm();
    await act(async () => {
      submitForm();
    });

    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith(formValues);
    expectNoSubmitResult();
    expectFormValues(formValues);

    await act(async () => {
      submission.resolve();
    });

    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();
    expectFormValues({ name: "", email: "", inquiry: "" });
    expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
  });

  test("should retain inputs on failure and clear the previous error during a successful retry", async () => {
    const retry = Promise.withResolvers<void>();
    const mockSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("submission failed"))
      .mockReturnValueOnce(retry.promise);
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();

    expect(await screen.findByText("送信に失敗しました。")).toBeInTheDocument();
    expectFormValues(formValues);
    expect(screen.queryByText("送信が完了しました。")).not.toBeInTheDocument();

    await act(async () => {
      submitForm();
    });

    expect(mockSubmit).toHaveBeenCalledTimes(2);
    expect(mockSubmit).toHaveBeenNthCalledWith(2, formValues);
    expectNoSubmitResult();
    expectFormValues(formValues);

    await act(async () => {
      retry.resolve();
    });

    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();
    expectFormValues({ name: "", email: "", inquiry: "" });
    expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
  });

  test("should clear the previous success during resubmission and retain inputs if it fails", async () => {
    const resubmission = Promise.withResolvers<void>();
    const mockSubmit = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockReturnValueOnce(resubmission.promise);
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();

    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();

    fillForm();
    await act(async () => {
      submitForm();
    });

    expect(mockSubmit).toHaveBeenCalledTimes(2);
    expect(mockSubmit).toHaveBeenNthCalledWith(2, formValues);
    expectNoSubmitResult();
    expectFormValues(formValues);

    await act(async () => {
      resubmission.reject(new Error("submission failed"));
    });

    expect(await screen.findByText("送信に失敗しました。")).toBeInTheDocument();
    expectFormValues(formValues);
    expect(screen.queryByText("送信が完了しました。")).not.toBeInTheDocument();
  });

  test("should clear the previous failure result on an invalid submission", async () => {
    const mockSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("submission failed"));
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();
    expect(await screen.findByText("送信に失敗しました。")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("名前"), {
      target: { value: "" },
    });
    submitForm();

    await waitFor(() => {
      expect(screen.getByText("名前は必須です")).toBeInTheDocument();
      expect(
        screen.queryByText("送信に失敗しました。"),
      ).not.toBeInTheDocument();
    });
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith(formValues);
    expect(screen.queryByText("送信が完了しました。")).not.toBeInTheDocument();
    expectFormValues({ ...formValues, name: "" });
  });

  test("should clear the previous success result on an invalid submission", async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();
    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();

    submitForm();

    await waitFor(() => {
      expect(screen.getByText("名前は必須です")).toBeInTheDocument();
      expect(
        screen.queryByText("送信が完了しました。"),
      ).not.toBeInTheDocument();
    });
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
  });
});
