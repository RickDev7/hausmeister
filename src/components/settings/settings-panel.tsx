"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { useTheme } from "@/components/theme-provider";
import {
  getNotificationPermission,
  sendTestNotification,
  setupBackgroundNotifications,
  teardownBackgroundNotifications,
} from "@/lib/notifications";
import type { Locale, NotificationSettings, PutOutLeadDays, ViewMode } from "@/types";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { SectionTitle } from "@/components/ui/ref-card";
import { formatAppVersionLabel } from "@/lib/app-version";

export function SettingsPanel() {
  const { settings, updateSettings } = useApp();
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [testingNotif, setTestingNotif] = useState(false);
  const [pushStatus, setPushStatus] = useState<"idle" | "ok" | "partial" | "off">("idle");

  useEffect(() => {
    setNotifPermission(getNotificationPermission());
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (notifPermission !== "granted") {
      setPushStatus(settings.notifications.enabled ? "partial" : "off");
      return;
    }
    if (!settings.notifications.enabled) {
      setPushStatus("off");
      return;
    }
    setupBackgroundNotifications().then(({ pushRegistered }) => {
      setPushStatus(pushRegistered ? "ok" : "partial");
    });
  }, [notifPermission, settings.notifications.enabled]);

  const refreshPushRegistration = async () => {
    const { pushRegistered } = await setupBackgroundNotifications();
    setPushStatus(pushRegistered ? "ok" : "partial");
  };

  const updateNotifications = async (partial: Partial<NotificationSettings>) => {
    const next = { ...settings.notifications, ...partial };
    await updateSettings({ ...settings, notifications: next });
    if (partial.enabled === false) {
      await teardownBackgroundNotifications();
      setPushStatus("off");
    } else if (notifPermission === "granted" && next.enabled) {
      const { pushRegistered } = await setupBackgroundNotifications();
      setPushStatus(pushRegistered ? "ok" : "partial");
    }
  };

  const enableNotifications = async () => {
    const { permission, pushRegistered } = await setupBackgroundNotifications();
    setNotifPermission(permission);
    if (permission === "granted") {
      await updateNotifications({ enabled: true });
      setPushStatus(pushRegistered ? "ok" : "partial");
    }
  };

  const installApp = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    setDeferredPrompt(null);
  };

  const testNotification = async () => {
    setTestingNotif(true);
    try {
      const sent = await sendTestNotification();
      if (!sent) {
        const { permission, pushRegistered } = await setupBackgroundNotifications();
        setNotifPermission(permission);
        if (permission === "granted") {
          await updateNotifications({ enabled: true });
          setPushStatus(pushRegistered ? "ok" : "partial");
          await sendTestNotification();
        }
      }
    } finally {
      setTestingNotif(false);
    }
  };

  const handleLocale = async (locale: Locale) => {
    await updateSettings({ ...settings, locale });
  };

  const handleViewMode = async (viewMode: ViewMode) => {
    await updateSettings({ ...settings, viewMode });
  };

  const handlePutOutLeadDays = async (putOutLeadDays: PutOutLeadDays) => {
    await updateSettings({ ...settings, putOutLeadDays });
  };

  return (
    <div className="mt-4 space-y-6">
      {deferredPrompt && (
        <div className="settings-group flex items-center justify-between gap-3 p-4">
          <div>
            <p className="font-semibold">{t.settings.install}</p>
            <p className="text-sm text-on-surface-variant">{t.settings.installHint}</p>
          </div>
          <button type="button" onClick={installApp} className="btn-primary shrink-0 cursor-pointer text-sm">
            {t.settings.install}
          </button>
        </div>
      )}

      <section className="space-y-3">
        <SectionTitle>{t.settings.locale}</SectionTitle>
        <div className="settings-group">
          <div className="settings-row">
            <span className="text-sm font-medium">{t.settings.locale}</span>
            <select
              value={settings.locale}
              onChange={(e) => handleLocale(e.target.value as Locale)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm cursor-pointer"
            >
              <option value="pt-BR">Português (BR)</option>
              <option value="de">Deutsch</option>
              <option value="en">English</option>
            </select>
          </div>
          <ViewModeBlock
            viewMode={settings.viewMode}
            onChange={handleViewMode}
            compactLabel={t.settings.compact}
            detailedLabel={t.settings.detailed}
            viewModeLabel={t.settings.viewMode}
          />
        </div>
      </section>

      <section className="space-y-3">
        <SectionTitle>{t.settings.putOutLeadTitle}</SectionTitle>
        <LeadDaysBlock
          value={settings.putOutLeadDays}
          hint={t.settings.putOutLeadHint}
          onChange={handlePutOutLeadDays}
          options={[
            { value: 0 as PutOutLeadDays, label: t.settings.putOutSameDay },
            { value: 1 as PutOutLeadDays, label: t.settings.putOutOneDay },
            { value: 2 as PutOutLeadDays, label: t.settings.putOutTwoDays },
          ]}
        />
      </section>

      <section className="space-y-3">
        <SectionTitle>{t.settings.appearance}</SectionTitle>
        <ThemeBlock
          theme={theme}
          onChange={setTheme}
          labels={{
            light: t.settings.themeLight,
            dark: t.settings.themeDark,
            system: t.settings.themeSystem,
          }}
        />
      </section>

      <section className="space-y-3">
        <SectionTitle>{t.settings.notifications}</SectionTitle>
        <div className="settings-group">
          <div className="settings-row">
            <span className="font-medium">{t.settings.enableNotif}</span>
            {notifPermission === "granted" ? (
              <Switch
                checked={settings.notifications.enabled}
                onCheckedChange={(checked) => updateNotifications({ enabled: checked })}
              />
            ) : (
              <button type="button" onClick={enableNotifications} className="btn-primary cursor-pointer px-4 py-2 text-sm">
                {t.settings.allow}
              </button>
            )}
          </div>

          {settings.notifications.enabled && notifPermission === "granted" && (
            <div className="settings-block space-y-4 border-t border-outline-variant">
              {pushStatus === "ok" && <p className="text-xs text-primary">{t.settings.pushOk}</p>}
              {pushStatus === "partial" && (
                <div className="space-y-2">
                  <p className="text-xs text-on-surface-variant">{t.settings.pushPartial}</p>
                  <button type="button" onClick={refreshPushRegistration} className="btn-outline w-full cursor-pointer text-sm">
                    {t.settings.pushResync}
                  </button>
                </div>
              )}

              <NotificationTimeItem
                label={t.settings.dayBefore}
                enabled={settings.notifications.dayBeforeEnabled}
                time={settings.notifications.dayBeforeTime}
                onEnabledChange={(v) => updateNotifications({ dayBeforeEnabled: v })}
                onTimeChange={(v) => updateNotifications({ dayBeforeTime: v })}
              />
              <NotificationTimeItem
                label={t.settings.dayOf}
                enabled={settings.notifications.dayOfEnabled}
                time={settings.notifications.dayOfTime}
                onEnabledChange={(v) => updateNotifications({ dayOfEnabled: v })}
                onTimeChange={(v) => updateNotifications({ dayOfTime: v })}
              />
              <NotificationTimeItem
                label={t.settings.evening}
                hint={t.settings.eveningHint}
                enabled={settings.notifications.eveningReminderEnabled}
                time={settings.notifications.eveningReminderTime}
                onEnabledChange={(v) => updateNotifications({ eveningReminderEnabled: v })}
                onTimeChange={(v) => updateNotifications({ eveningReminderTime: v })}
              />

              <button
                type="button"
                onClick={testNotification}
                disabled={testingNotif}
                className="btn-outline w-full cursor-pointer text-sm"
              >
                {testingNotif ? "..." : t.settings.testNotif}
              </button>
            </div>
          )}
        </div>
      </section>

      <p className="pb-1 text-center text-xs text-on-surface-variant">{t.settings.privacy}</p>
      <p className="pb-4 text-center text-xs font-medium tabular-nums text-on-surface-variant">
        {t.settings.versionLabel}: {formatAppVersionLabel()}
      </p>
    </div>
  );
}

function ViewModeBlock({
  viewMode,
  onChange,
  viewModeLabel,
  compactLabel,
  detailedLabel,
}: {
  viewMode: ViewMode;
  onChange: (m: ViewMode) => void;
  viewModeLabel: string;
  compactLabel: string;
  detailedLabel: string;
}) {
  return (
    <div className="settings-block border-t border-outline-variant">
      <p className="mb-3 text-sm font-medium">{viewModeLabel}</p>
      <div className="segmented segmented-2">
        {(["compact", "detailed"] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            data-active={settingsViewModeActive(viewMode, mode)}
            onClick={() => onChange(mode)}
            className="segment-btn cursor-pointer"
          >
            {mode === "compact" ? compactLabel : detailedLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

function settingsViewModeActive(current: ViewMode, mode: ViewMode) {
  return current === mode ? "true" : "false";
}

function LeadDaysBlock({
  value,
  hint,
  onChange,
  options,
}: {
  value: PutOutLeadDays;
  hint: string;
  onChange: (v: PutOutLeadDays) => void;
  options: { value: PutOutLeadDays; label: string }[];
}) {
  return (
    <div className="settings-group settings-block">
      <p className="mb-3 text-sm text-on-surface-variant">{hint}</p>
      <div className="segmented segmented-3">
        {options.map(({ value: v, label }) => (
          <button
            key={v}
            type="button"
            data-active={value === v ? "true" : "false"}
            onClick={() => onChange(v)}
            className="segment-btn cursor-pointer"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ThemeBlock({
  theme,
  onChange,
  labels,
}: {
  theme: "light" | "dark" | "system";
  onChange: (t: "light" | "dark" | "system") => void;
  labels: { light: string; dark: string; system: string };
}) {
  return (
    <div className="settings-group settings-block">
      <div className="segmented segmented-3">
        {(
          [
            { key: "light" as const, label: labels.light },
            { key: "dark" as const, label: labels.dark },
            { key: "system" as const, label: labels.system },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            data-active={theme === key ? "true" : "false"}
            onClick={() => onChange(key)}
            className="segment-btn cursor-pointer"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function NotificationTimeItem({
  label,
  hint,
  enabled,
  time,
  onEnabledChange,
  onTimeChange,
}: {
  label: string;
  hint?: string;
  enabled: boolean;
  time: string;
  onEnabledChange: (v: boolean) => void;
  onTimeChange: (v: string) => void;
}) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-low p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-sm font-medium">{label}</span>
          {hint && <p className="text-xs text-on-surface-variant">{hint}</p>}
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} />
      </div>
      {enabled && (
        <Input
          type="time"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          className="mt-2 h-9 w-full text-sm"
        />
      )}
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}