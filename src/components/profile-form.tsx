"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/app/actions";
import { FormMessage } from "./form-message";

export function ProfileForm({ fullName }: { fullName: string }) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return (
    <form action={action} className="space-y-3">
      <label className="block space-y-1 text-sm font-medium">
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

const PASSWORD_FIELDS = [
  ["current_password", "Mật khẩu hiện tại", "current-password"],
  ["new_password", "Mật khẩu mới", "new-password"],
  ["confirm_password", "Nhập lại mật khẩu mới", "new-password"],
] as const;

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="space-y-3">
      {PASSWORD_FIELDS.map(([name, label, autoComplete]) => (
        <label key={name} className="block space-y-1 text-sm font-medium">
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
