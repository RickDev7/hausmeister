"use client";

import { useEffect } from "react";
import { useApp } from "@/hooks/use-app";
import { localeToHtmlLang } from "@/lib/locale-html";

/** Aplica locale (e outros sinais do documento) sempre que as definições mudam ou são carregadas. */
export function AppSettingsSync() {
  const { settings } = useApp();

  useEffect(() => {
    document.documentElement.lang = localeToHtmlLang(settings.locale);
  }, [settings.locale]);

  return null;
}