import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "./supabase";
import type { Profile } from "./types";

export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.claims.sub)
    .maybeSingle<Profile>();
  if (error) throw new Error(error.message);
  return profile;
});

export async function requireProfile() {
  return (await getProfile()) ?? redirect("/login");
}

/** Trang chấm công chỉ dành cho user; admin được đưa về trang quản trị. */
export async function requireUser() {
  const profile = await requireProfile();
  if (profile.role === "admin") redirect("/admin");
  return profile;
}

export async function requireAdmin() {
  const profile = await requireProfile();
  if (profile.role !== "admin") notFound();
  return profile;
}
