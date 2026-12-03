"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup } from "@/app/actions";
import { FormMessage } from "./form-message";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState(isSignup ? signup : login, {});
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-4">
      <p className="mb-6 text-center text-3xl font-semibold text-link">Zok</p>
      <form action={action} className="card space-y-4">
        <h1 className="text-xl">{isSignup ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        {isSignup && (
          <label className="block space-y-1 text-sm font-medium">
            <span>Họ tên</span>
            <input
              className="input"
              name="full_name"
              autoComplete="name"
              maxLength={100}
              required
              defaultValue={state.fullName}
            />
          </label>
        )}
        <label className="block space-y-1 text-sm font-medium">
          <span>Email</span>
          <input className="input" type="email" name="email" autoComplete="email" required defaultValue={state.email} />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Mật khẩu</span>
          <input
            className="input"
            type="password"
            name="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
          />
        </label>
        <FormMessage state={state} />
        <button className="btn-primary w-full" disabled={pending}>
          {pending ? "Đang xử lý…" : isSignup ? "Đăng ký" : "Đăng nhập"}
        </button>
        <p className="text-center text-sm text-muted">
          {isSignup ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <Link href={isSignup ? "/login" : "/signup"} className="link">
            {isSignup ? "Đăng nhập" : "Đăng ký"}
          </Link>
        </p>
      </form>
    </main>
  );
}
