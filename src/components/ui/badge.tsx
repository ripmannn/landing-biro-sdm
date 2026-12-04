import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "success" | "warning" | "muted";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-[#005AA9]/8 text-[#005AA9] border-[#005AA9]/20",
    outline: "bg-white text-slate-700 border-slate-200 shadow-2xs",
    success: "bg-[#6DBE45]/12 text-[#25630a] border-[#6DBE45]/30",
    warning: "bg-[#F58220]/12 text-[#a64b00] border-[#F58220]/30",
    muted: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-tight",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
