"use client";

import type { PropsWithChildren } from "react";
import { motion } from "framer-motion";

export function Card(
  props: PropsWithChildren<{ className?: string; as?: "div" | "section" }>,
) {
  const Tag = motion[props.as ?? "div"];
  return (
    <Tag
      className={
        "rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-blue-200/70 hover:shadow-2xl hover:shadow-blue-600/10 focus-within:ring-4 focus-within:ring-blue-600/10 " +
        (props.className ?? "")
      }
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      {props.children}
    </Tag>
  );
}
