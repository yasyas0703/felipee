import type { ComponentProps } from "react";

export function Label(props: ComponentProps<"label">) {
  const { className, ...rest } = props;
  return (
    <label
      className={
        "text-sm font-semibold text-zinc-900 " + (className ?? "")
      }
      {...rest}
    />
  );
}

export function Input(props: ComponentProps<"input">) {
  const { className, ...rest } = props;
  return (
    <input
      className={
        "h-11 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-600/20 " +
        (className ?? "")
      }
      {...rest}
    />
  );
}

export function HelperText(props: ComponentProps<"p">) {
  const { className, children, ...rest } = props;
  return (
    <p className={"text-xs text-zinc-500 " + (className ?? "")} {...rest}>
      {children}
    </p>
  );
}

export function Alert(
  props: ComponentProps<"div"> & { tone?: "info" | "error" | "success" },
) {
  const tone = props.tone ?? "info";
  const base = "rounded-2xl border px-4 py-3 text-sm";
  const cls =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-blue-200 bg-blue-50 text-blue-900";

  const { className, ...rest } = props;
  return <div className={`${base} ${cls} ${className ?? ""}`} {...rest} />;
}
