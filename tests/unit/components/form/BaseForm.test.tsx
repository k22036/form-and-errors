import { describe, expect, test, vi } from "bun:test";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

describe("BaseForm", () => {
  test("should render form header", () => {
    const headerText = "テストフォーム";
    render(<BaseForm headerText={headerText} />);

    expect(screen.getByText(headerText)).toBeInTheDocument();
  });

  test("should submit form with valid data and reset inputs on success", async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();

    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith(formValues);
    expectFormValues({ name: "", email: "", inquiry: "" });
    expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
  });

  test("should retain inputs on failure and reset them after a successful retry", async () => {
    const mockSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("submission failed"))
      .mockResolvedValueOnce(undefined);
    render(<BaseForm submitHandler={mockSubmit} />);

    fillForm();
    submitForm();

    expect(await screen.findByText("送信に失敗しました。")).toBeInTheDocument();
    expectFormValues(formValues);
    expect(screen.queryByText("送信が完了しました。")).not.toBeInTheDocument();

    submitForm();

    expect(await screen.findByText("送信が完了しました。")).toBeInTheDocument();
    expect(mockSubmit).toHaveBeenCalledTimes(2);
    expect(mockSubmit).toHaveBeenNthCalledWith(2, formValues);
    expectFormValues({ name: "", email: "", inquiry: "" });
    expect(screen.queryByText("送信に失敗しました。")).not.toBeInTheDocument();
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
