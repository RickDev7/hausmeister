"use client";

import { cn } from "@/lib/utils";

interface ComplianceRingProps {
  rate: number;
  label: string;
  size?: number;
  className?: string;
}

export function ComplianceRing({ rate, label, size = 112, className }: ComplianceRingProps) {
  const clamped = Math.min(100, Math.max(0, rate));
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn("relative inline-flex flex-col items-center", className)}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-surface-container-highest"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="text-2xl font-bold tabular-nums text-on-surface">{clamped}%</span>
        <span className="text-[10px] font-medium uppercase tracking-wide text-on-surface-variant leading-tight">
          {label}
        </span>
      </div>
    </div>
  );
}