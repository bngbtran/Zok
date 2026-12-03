import type { FormState } from "@/lib/types";

/** plain: giữ màu chữ của khối chứa nó, dùng trên nền màu thương hiệu. */
export function FormMessage({ state, plain }: { state: FormState; plain?: boolean }) {
  if (state.error) {
    return (
      <p role="alert" className={`text-sm font-bold ${plain ? "" : "text-danger"}`}>
        {state.error}
      </p>
    );
  }
  if (state.ok) {
    return (
      <p role="status" className={`text-sm font-bold ${plain ? "" : "text-good"}`}>
        {state.ok}
      </p>
    );
  }
  return null;
}
