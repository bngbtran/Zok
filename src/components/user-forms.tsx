"use client";

import { useActionState } from "react";
import { adminCreateUser, adminDeleteUser, adminSetRole } from "@/app/actions";
import type { Profile } from "@/lib/types";
import { FormMessage } from "./form-message";

function RoleSelect({ role = "user" }: { role?: Profile["role"] }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>Vai trò</span>
      <select className="input" name="role" defaultValue={role}>
        <option value="user">Người dùng</option>
        <option value="admin">Quản trị viên</option>
      </select>
    </label>
  );
}

export function CreateUserForm() {
  const [state, action, pending] = useActionState(adminCreateUser, {});
  return (
    <form action={action} className="card space-y-4">
      <h2>Thêm người dùng</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-medium">
          <span>Họ tên</span>
          <input
            className="input"
            name="full_name"
            maxLength={100}
            required
            autoComplete="off"
            defaultValue={state.fullName}
          />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Email</span>
          <input className="input" type="email" name="email" required autoComplete="off" defaultValue={state.email} />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Mật khẩu ban đầu</span>
          <input className="input" type="password" name="password" required autoComplete="new-password" />
        </label>
        <RoleSelect />
      </div>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : "Thêm"}
      </button>
    </form>
  );
}

/** Họ tên và email chỉ đọc (không có name nên không gửi lên server); admin chỉ đổi vai trò. */
export function UserRoleForm({ user, isSelf }: { user: Profile; isSelf: boolean }) {
  const [state, action, pending] = useActionState(adminSetRole, {});
  return (
    <form action={action} className="card space-y-4">
      <h2>Thông tin tài khoản</h2>
      <input type="hidden" name="id" value={user.id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-medium">
          <span>Họ tên</span>
          <input className="input bg-page text-muted" readOnly value={user.full_name} />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Email</span>
          <input className="input bg-page text-muted" readOnly value={user.email} />
        </label>
        {/* key: hiện đúng vai trò mới sau khi lưu */}
        {!isSelf && <RoleSelect key={user.role} role={user.role} />}
      </div>
      <FormMessage state={state} />
      {!isSelf && (
        <button className="btn-primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu vai trò"}
        </button>
      )}
    </form>
  );
}

export function DeleteUserForm({ id, label }: { id: string; label: string }) {
  const [state, action, pending] = useActionState(adminDeleteUser, {});
  return (
    <form
      action={action}
      className="card space-y-3"
      onSubmit={(event) => {
        if (!confirm(`Xoá “${label}” cùng toàn bộ công việc và log chấm công? Không khôi phục được.`)) {
          event.preventDefault();
        }
      }}
    >
      <h2>Xoá người dùng</h2>
      <p className="text-sm text-muted">Xoá luôn toàn bộ công việc và log chấm công của người này.</p>
      <input type="hidden" name="id" value={id} />
      <FormMessage state={state} />
      <button className="btn text-danger" disabled={pending}>
        {pending ? "Đang xoá…" : "Xoá người dùng"}
      </button>
    </form>
  );
}
