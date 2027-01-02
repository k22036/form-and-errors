import type { InquiryFormValues } from "@/lib/types/form";

export const validInquiry = {
  name: "山田太郎",
  email: "test@example.com",
  inquiry: "お問い合わせ内容です",
} satisfies InquiryFormValues;
