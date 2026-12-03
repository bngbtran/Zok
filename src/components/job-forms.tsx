"use client";

import { useActionState, useState } from "react";
import { createJob, deleteJob, setJobArchived, updateJob } from "@/app/actions";
import { formatMinutes } from "@/lib/format";
import { OTHER_COLOR } from "@/lib/job-colors";
import type { FormState, Job } from "@/lib/types";
import { FormMessage } from "./form-message";
import { Icon } from "./icon";
import { Modal } from "./modal";

function JobFields({ job }: { job?: Job }) {
  return (
    <>
      <label className="field">
        <span>Tên công việc</span>
        <input className="input" name="name" maxLength={100} required defaultValue={job?.name} />
      </label>
      <label className="field">
        <span>Mô tả (không bắt buộc)</span>
        <textarea className="input" name="description" rows={3} maxLength={1000} defaultValue={job?.description} />
      </label>
    </>
  );
}

export function CreateJobForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await createJob(prev, form);
    if (!result.error) setOpen(false);
    return result;
  }, {});
  return (
    <div className="flex flex-wrap items-center gap-4">
      {!open && <FormMessage state={state} />}
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <Icon name="plus" />
        Thêm công việc
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Thêm công việc">
        <form action={action} className="space-y-4">
          <JobFields />
          {state.error && <FormMessage state={state} />}
          <button className="btn-primary w-full" disabled={pending}>
            {pending ? "Đang lưu…" : "Thêm"}
          </button>
        </form>
      </Modal>
    </div>
  );
}

type ListProps = {
  jobs: Job[];
  colors: Record<string, string>;
  /** Số phút trong tháng này theo từng công việc. */
  minutes: Record<string, number>;
};

export function JobList({ jobs, colors, minutes }: ListProps) {
  const groups = [
    { title: "", jobs: jobs.filter((job) => !job.archived_at) },
    { title: "Đã lưu trữ", jobs: jobs.filter((job) => job.archived_at) },
  ];
  return groups.map(
    (group) =>
      group.jobs.length > 0 && (
        <section key={group.title} className="space-y-4">
          {group.title && <h2 className="pt-4">{group.title}</h2>}
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.jobs.map((job) => (
              <JobItem key={job.id} job={job} color={colors[job.id] ?? OTHER_COLOR} minutes={minutes[job.id] ?? 0} />
            ))}
          </ul>
        </section>
      ),
  );
}

function JobItem({ job, color, minutes }: { job: Job; color: string; minutes: number }) {
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const close = () => setDialog(null);
  const [editState, editAction, saving] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await updateJob(prev, form);
    if (!result.error) close();
    return result;
  }, {});
  const [archiveState, archiveAction, archiving] = useActionState(setJobArchived, {});
  const [deleteState, deleteAction, deleting] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await deleteJob(prev, form);
    close();
    return result;
  }, {});

  return (
    <li className="card flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="mt-1 size-5 shrink-0 rounded-md" style={{ background: color }} />
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-bold tracking-tight break-words">{job.name}</h3>
          {job.description && (
            <p className="mt-1 text-sm break-words whitespace-pre-line text-muted">{job.description}</p>
          )}
        </div>
      </div>
      <FormMessage state={archiveState} />
      <FormMessage state={deleteState} />
      <div className="mt-auto flex items-end justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-muted">Tháng này</p>
          <p className="text-xl font-bold tracking-tight whitespace-nowrap max-[350px]:text-lg">{formatMinutes(minutes)}</p>
        </div>
        <div className="-mr-2 -mb-2 flex">
          <button className="btn-icon" aria-label="Sửa" title="Sửa" onClick={() => setDialog("edit")}>
            <Icon name="edit" />
          </button>
          <form action={archiveAction}>
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="archived" value={String(!job.archived_at)} />
            <button
              className="btn-icon"
              aria-label={job.archived_at ? "Khôi phục" : "Lưu trữ"}
              title={job.archived_at ? "Khôi phục" : "Lưu trữ"}
              disabled={archiving}
            >
              <Icon name={job.archived_at ? "restore" : "archive"} />
            </button>
          </form>
          <button className="btn-icon hover:text-danger" aria-label="Xoá" title="Xoá" onClick={() => setDialog("delete")}>
            <Icon name="trash" />
          </button>
        </div>
      </div>

      <Modal open={dialog === "edit"} onClose={close} title="Sửa công việc">
        <form action={editAction} className="space-y-4">
          <input type="hidden" name="id" value={job.id} />
          <JobFields job={job} />
          <FormMessage state={editState} />
          <button className="btn-primary w-full" disabled={saving}>
            {saving ? "Đang lưu…" : "Lưu"}
          </button>
        </form>
      </Modal>
      <Modal open={dialog === "delete"} onClose={close} title={`Xoá công việc “${job.name}”?`}>
        <form action={deleteAction} className="flex justify-end gap-2">
          <input type="hidden" name="id" value={job.id} />
          <button type="button" className="btn" onClick={close}>
            Giữ lại
          </button>
          <button className="btn-danger" disabled={deleting}>
            {deleting ? "Đang xoá…" : "Xoá công việc"}
          </button>
        </form>
      </Modal>
    </li>
  );
}
