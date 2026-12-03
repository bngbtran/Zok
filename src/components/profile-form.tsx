"use client";

import { useActionState } from "react";
import { changeEmail, changePassword, updateProfile } from "@/app/actions";
import { FormMessage } from "./form-message";

export function ProfileForm({ fullName }: { fullName: string }) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return (
    <form action={action} className="space-y-4">
      <label className="field">
        <span>Họ tên</span>
        <input
          key={fullName}
          className="input"
          name="full_name"
          autoComplete="name"
          maxLength={100}
          required
          defaultValue={fullName}
        />
      </label>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : "Lưu"}
      </button>
    </form>
  );
}

export function EmailForm() {
  const [state, action, pending] = useActionState(changeEmail, {});
  return (
    <form action={action} className="space-y-4">
      <label className="field">
        <span>Email mới</span>
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          required
          defaultValue={state.error ? state.email : undefined}
        />
      </label>
      <label className="field">
        <span>Mật khẩu hiện tại</span>
        <input className="input" type="password" name="current_password" autoComplete="current-password" required />
      </label>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : "Đổi email"}
      </button>
    </form>
  );
}

const PASSWORD_FIELDS = [
  ["current_password", "Mật khẩu hiện tại", "current-password"],
  ["new_password", "Mật khẩu mới", "new-password"],
  ["confirm_password", "Nhập lại mật khẩu mới", "new-password"],
] as const;

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="space-y-4">
      {PASSWORD_FIELDS.map(([name, label, autoComplete]) => (
        <label key={name} className="field">
          <span>{label}</span>
          <input className="input" type="password" name={name} autoComplete={autoComplete} required />
        </label>
      ))}
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : "Đổi mật khẩu"}
      </button>
    </form>
  );
}
