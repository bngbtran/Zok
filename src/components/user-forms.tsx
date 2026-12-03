"use client";

import { useActionState, useState } from "react";
import { adminCreateUser, adminDeleteUser, adminSetRole } from "@/app/actions";
import type { FormState, Profile } from "@/lib/types";
import { FormMessage } from "./form-message";
import { Icon } from "./icon";
import { Modal } from "./modal";

function RoleSelect({ role = "user" }: { role?: Profile["role"] }) {
  return (
    <label className="field">
      <span>Vai trò</span>
      <select className="input" name="role" defaultValue={role}>
        <option value="user">Người dùng</option>
        <option value="admin">Quản trị viên</option>
      </select>
    </label>
  );
}

export function CreateUserForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await adminCreateUser(prev, form);
    if (!result.error) setOpen(false);
    return result;
  }, {});
  return (
    <div className="flex flex-wrap items-center gap-4">
      {!open && <FormMessage state={state} />}
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <Icon name="plus" />
        Thêm người dùng
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Thêm người dùng">
        <form action={action} className="space-y-4">
          <label className="field">
            <span>Họ tên</span>
            <input
              className="input"
              name="full_name"
              maxLength={100}
              required
              autoComplete="off"
              defaultValue={state.error ? state.fullName : undefined}
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              className="input"
              type="email"
              name="email"
              required
              autoComplete="off"
              defaultValue={state.error ? state.email : undefined}
            />
          </label>
          <label className="field">
            <span>Mật khẩu ban đầu</span>
            <input className="input" type="password" name="password" required autoComplete="new-password" />
          </label>
          <RoleSelect />
          {state.error && <FormMessage state={state} />}
          <button className="btn-primary w-full" disabled={pending}>
            {pending ? "Đang lưu…" : "Thêm"}
          </button>
        </form>
      </Modal>
    </div>
  );
}

/** Họ tên và email chỉ đọc (không có name nên không gửi lên server); admin chỉ đổi vai trò. */
export function UserRoleForm({ user, isSelf }: { user: Profile; isSelf: boolean }) {
  const [state, action, pending] = useActionState(adminSetRole, {});
  return (
    <form action={action} className="card space-y-5">
      <h2>Thông tin tài khoản</h2>
      <input type="hidden" name="id" value={user.id} />
      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <label className="field">
          <span>Họ tên</span>
          <input className="input border-transparent bg-tint text-muted" readOnly value={user.full_name} />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input border-transparent bg-tint text-muted" readOnly value={user.email} />
        </label>
        {!isSelf && (
          <>
            {/* key: hiện đúng vai trò mới sau khi lưu */}
            <RoleSelect key={user.role} role={user.role} />
            <button className="btn-primary" disabled={pending}>
              {pending ? "Đang lưu…" : "Lưu vai trò"}
            </button>
          </>
        )}
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function DeleteUserForm({ id, label }: { id: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await adminDeleteUser(prev, form);
    setOpen(false);
    return result;
  }, {});
  return (
    <section className="card flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <h2>Xoá người dùng</h2>
        <p className="text-sm text-muted">Xoá luôn toàn bộ công việc và log chấm công của người này.</p>
        <FormMessage state={state} />
      </div>
      <button className="btn text-danger" onClick={() => setOpen(true)}>
        <Icon name="trash" />
        Xoá người dùng
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Xoá “${label}”?`}>
        <form action={action} className="space-y-6">
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-muted">
            Toàn bộ công việc và log chấm công của người này cũng bị xoá. Không khôi phục được.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              Giữ lại
            </button>
            <button className="btn-danger" disabled={pending}>
              {pending ? "Đang xoá…" : "Xoá vĩnh viễn"}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
