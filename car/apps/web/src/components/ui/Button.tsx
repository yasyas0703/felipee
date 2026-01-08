import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost";

type Props =
  | ({ as?: "button"; variant?: Variant } & ComponentProps<"button">)
  | ({ as: "link"; href: string; variant?: Variant } & Omit<
      ComponentProps<typeof Link>,
      "href"
    >);

function classes(variant: Variant): string {
  if (variant === "secondary") {
    return "inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-900 shadow-md transition-all duration-300 hover:bg-zinc-50 hover:shadow-xl hover:shadow-blue-600/10 hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40";
  }
  if (variant === "ghost") {
    return "inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold text-zinc-700 transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40";
  }
  return "inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all duration-300 hover:from-blue-700 hover:to-cyan-700 hover:shadow-xl hover:shadow-blue-600/40 hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40";
}

export function Button(props: Props) {
  const variant = props.variant ?? "primary";

  if (props.as === "link") {
    const { href, className, as: _as, variant: _variant, ...rest } = props;
    return (
      <Link
        href={href}
        className={`${classes(variant)} ${className ?? ""}`.trim()}
        {...rest}
      />
    );
  }

  const { className, as: _as, variant: _variant, ...rest } = props;
  return (
    <button
      className={`${classes(variant)} ${className ?? ""}`.trim()}
      {...rest}
    />
  );
}
