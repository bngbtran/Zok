import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Đăng ký" };

export default async function SignupPage() {
  if (await getProfile()) redirect("/");
  return <AuthForm mode="signup" />;
}
