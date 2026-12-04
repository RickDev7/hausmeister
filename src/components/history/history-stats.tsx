"use client";

import { useMemo } from "react";
import { Flame, TrendingUp } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { computeCheckInStats } from "@/lib/stats";

export function HistoryStats() {
  const { checkIns } = useApp();
  const { t } = useI18n();

  const stats = useMemo(() => computeCheckInStats(checkIns), [checkIns]);

  if (checkIns.length === 0) return null;

  return (
    <div className="ref-card space-y-4 p-4">
      <h2 className="flex items-center gap-2 font-headline-md text-headline-md text-on-surface">
        <TrendingUp className="h-5 w-5" aria-hidden />
        {t.history.stats}
      </h2>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-surface-container-low p-3">
          <p className="text-2xl font-bold tabular-nums text-on-surface">{stats.totalCheckIns}</p>
          <p className="text-xs text-on-surface-variant">{t.history.total}</p>
        </div>
        <div className="rounded-xl bg-surface-container-low p-3">
          <p className="text-2xl font-bold tabular-nums text-on-surface">{stats.thisMonth}</p>
          <p className="text-xs text-on-surface-variant">{t.history.thisMonth}</p>
        </div>
        <div className="rounded-xl bg-primary-container p-3">
          <p className="flex items-center justify-center gap-1 text-2xl font-bold tabular-nums text-on-primary-container">
            <Flame className="h-5 w-5" aria-hidden />
            {stats.currentStreak}
          </p>
          <p className="text-xs text-on-primary-container">{t.history.streak}</p>
        </div>
      </div>
    </div>
  );
}
