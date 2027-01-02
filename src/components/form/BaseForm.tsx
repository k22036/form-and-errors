"use client";
import { unstable_rethrow } from "next/navigation";

import type React from "react";
import { useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { fieldConfigs, formFields } from "@/lib/constants/form";
import type { InquiryFormField, InquiryFormValues } from "@/lib/types/form";
import SubmitFail from "./SubmitFail";
import SubmitSuccess from "./SubmitSuccess";

type SubmitResult = "idle" | "success" | "error";

type BaseFormProps = {
  headerText?: string;
  submitHandler?: (data: InquiryFormValues) => Promise<void> | void;
};

const BaseForm: React.FC<BaseFormProps> = ({ headerText, submitHandler }) => {
  const [submitResult, setSubmitResult] = useState<SubmitResult>("idle");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InquiryFormValues>({
    defaultValues: {
      name: "",
      email: "",
      inquiry: "",
    },
  });

  const onSubmit: SubmitHandler<InquiryFormValues> = async (data) => {
    setSubmitResult("idle");
    try {
      await submitHandler?.(data);
    } catch (error) {
      // Redirects are framework control flow, not failed submissions.
      unstable_rethrow(error);
      setSubmitResult("error");
      console.error(error);
      return;
    }
    // reset() clears the submission flags managed by React Hook Form.
    reset();
    setSubmitResult("success");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => setSubmitResult("idle"))}
      className="max-w-md mx-auto bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-md space-y-6"
    >
      {headerText && (
        <p className="text-zinc-800 dark:text-zinc-200 text-lg font-semibold mb-4">
          {headerText}
        </p>
      )}
      {Object.keys(formFields).map((key) => {
        const field = key as InquiryFormField;
        const config = fieldConfigs[field];
        const id = `form-${field}`;
        return (
          <div key={field} className="space-y-2">
            <label
              htmlFor={id}
              className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1"
            >
              {config.label}
            </label>
            {config.type === "textarea" ? (
              <textarea
                id={id}
                {...register(field, { required: `${config.label}は必須です` })}
                className="block w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
                rows={5}
              />
            ) : (
              <input
                id={id}
                type={config.type}
                {...register(field, { required: `${config.label}は必須です` })}
                className="block w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
              />
            )}
            {errors[field] && (
              <p
                className="text-sm text-red-600 dark:text-red-400 mt-1"
                id={`${id}-error`}
              >
                {errors[field]?.message as string}
              </p>
            )}
          </div>
        );
      })}
      <button
        type="submit"
        className="w-full py-3 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-bold rounded-lg shadow transition mt-6"
      >
        送信
      </button>
      {submitResult === "success" && <SubmitSuccess />}
      {submitResult === "error" && <SubmitFail />}
    </form>
  );
};

export default BaseForm;
