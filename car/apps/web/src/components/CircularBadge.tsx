"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface CircularBadgeProps {
  icon: LucideIcon;
  label: string;
  color?: "blue" | "green" | "cyan" | "teal";
}

const colors = {
  blue: "from-blue-500 to-blue-700",
  green: "from-emerald-500 to-emerald-700",
  cyan: "from-cyan-500 to-cyan-700",
  teal: "from-teal-500 to-teal-700",
};

export function CircularBadge({ icon: Icon, label, color = "blue" }: CircularBadgeProps) {
  return (
    <motion.div
      className="flex flex-col items-center gap-3"
      whileHover={{ scale: 1.1 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className={`relative w-20 h-20 rounded-full bg-gradient-to-br ${colors[color]} flex items-center justify-center shadow-lg`}>
        <motion.div
          className="absolute inset-0 rounded-full bg-white/20"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <Icon className="w-8 h-8 text-white relative z-10" strokeWidth={2.5} />
      </div>
      <p className="text-sm font-semibold text-zinc-700">{label}</p>
    </motion.div>
  );
}
