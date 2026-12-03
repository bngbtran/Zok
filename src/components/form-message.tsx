import type { FormState } from "@/lib/types";

/** onMan: dùng trên nền mận. */
export function FormMessage({ state, onMan }: { state: FormState; onMan?: boolean }) {
  if (state.error) {
    return (
      <p role="alert" className={`text-sm font-medium ${onMan ? "text-hong-soft" : "text-danger"}`}>
        {state.error}
      </p>
    );
  }
  if (state.ok) {
    return (
      <p role="status" className={`text-sm font-medium ${onMan ? "text-com" : "text-good"}`}>
        {state.ok}
      </p>
    );
  }
  return null;
}
