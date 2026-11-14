"use server";

import { z } from "zod";
import { contactInterestValues } from "@/config/contact";
import { siteConfig } from "@/config/site";

const contactFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Enter your first name.")
    .max(80, "First name is too long."),
  lastName: z
    .string()
    .trim()
    .min(2, "Enter your last name.")
    .max(80, "Last name is too long."),
  company: z
    .string()
    .trim()
    .min(2, "Enter your company name.")
    .max(120, "Company name is too long."),
  title: z
    .string()
    .trim()
    .min(2, "Enter your role or title.")
    .max(120, "Title is too long."),
  email: z.string().trim().email("Enter a valid work email address."),
  interests: z
    .array(z.enum(contactInterestValues))
    .min(1, "Select at least one area of interest."),
  project: z
    .string()
    .trim()
    .min(20, "Tell us a little more about your project.")
    .max(5000, "Project details must be under 5,000 characters."),
});

type ContactField = keyof z.infer<typeof contactFormSchema>;

export type ContactFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string[]>>;
};

export async function submitContactForm(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const website = formData.get("website");

  if (typeof website === "string" && website.length > 0) {
    return { status: "success" };
  }

  const result = contactFormSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    company: formData.get("company"),
    title: formData.get("title"),
    email: formData.get("email"),
    interests: formData.getAll("interests"),
    project: formData.get("project"),
  });

  if (!result.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  // Add rate limiting and the Resend delivery call here before production use.
  return {
    status: "success",
    message: `Your details are valid, but email delivery is not connected yet. Please email ${siteConfig.contact.email} for an immediate response.`,
  };
}
