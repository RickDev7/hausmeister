"use client";

import { useEffect, useState } from "react";
import { getBerlinTodayKey } from "@/lib/berlin-date";

/** Atualiza a data «hoje» em Berlim a cada minuto e ao voltar ao separador. */
export function useBerlinTodayKey(): string {
  const [todayKey, setTodayKey] = useState(() => getBerlinTodayKey());

  useEffect(() => {
    const sync = () => {
      const next = getBerlinTodayKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    sync();
    const intervalId = window.setInterval(sync, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return todayKey;
}