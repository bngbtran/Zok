"use client";

import { useActionState, useState } from "react";
import { createJob, deleteJob, setJobArchived, updateJob } from "@/app/actions";
import type { FormState, Job } from "@/lib/types";
import { FormMessage } from "./form-message";

function JobFields({ job }: { job?: Job }) {
  return (
    <>
      <label className="block space-y-1 text-sm font-medium">
        <span>Tên công việc</span>
        <input className="input" name="name" maxLength={100} required defaultValue={job?.name} />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Mô tả (không bắt buộc)</span>
        <textarea className="input" name="description" rows={2} maxLength={1000} defaultValue={job?.description} />
      </label>
    </>
  );
}

export function CreateJobForm() {
  const [state, action, pending] = useActionState(createJob, {});
  return (
    <form action={action} className="card space-y-4">
      <h2>Thêm công việc</h2>
      <JobFields />
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : "Thêm"}
      </button>
    </form>
  );
}

export function JobList({ jobs }: { jobs: Job[] }) {
  const active = jobs.filter((job) => !job.archived_at);
  const archived = jobs.filter((job) => job.archived_at);
  return (
    <>
      {active.length > 0 && (
        <ul className="space-y-3">
          {active.map((job) => (
            <JobItem key={job.id} job={job} />
          ))}
        </ul>
      )}
      {archived.length > 0 && (
        <section className="space-y-3">
          <h2>Đã lưu trữ</h2>
          <ul className="space-y-3">
            {archived.map((job) => (
              <JobItem key={job.id} job={job} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function JobItem({ job }: { job: Job }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, saving] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await updateJob(prev, form);
    if (!result.error) setEditing(false);
    return result;
  }, {});
  const [archiveState, archiveAction, archiving] = useActionState(setJobArchived, {});
  const [deleteState, deleteAction, deleting] = useActionState(deleteJob, {});

  if (editing) {
    return (
      <li className="card">
        <form action={editAction} className="space-y-4">
          <input type="hidden" name="id" value={job.id} />
          <JobFields job={job} />
          <FormMessage state={editState} />
          <div className="flex gap-2">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Đang lưu…" : "Lưu"}
            </button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>
              Huỷ
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="card space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <p className="font-semibold break-words">{job.name}</p>
          {job.description && <p className="text-sm break-words whitespace-pre-line text-muted">{job.description}</p>}
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => setEditing(true)}>
            Sửa
          </button>
          <form action={archiveAction}>
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="archived" value={String(!job.archived_at)} />
            <button className="btn" disabled={archiving}>
              {job.archived_at ? "Khôi phục" : "Lưu trữ"}
            </button>
          </form>
          <form
            action={deleteAction}
            onSubmit={(event) => {
              if (!confirm(`Xoá công việc “${job.name}”?`)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={job.id} />
            <button className="btn text-danger" disabled={deleting}>
              Xoá
            </button>
          </form>
        </div>
      </div>
      <FormMessage state={archiveState} />
      <FormMessage state={deleteState} />
    </li>
  );
}
