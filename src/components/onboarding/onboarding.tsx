"use client";

import { useState } from "react";
import { FileUp, CalendarDays, Bell } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { RefCard } from "@/components/ui/ref-card";
import { cn } from "@/lib/utils";

const steps = [
  { icon: FileUp, titleKey: "step1title" as const, descKey: "step1desc" as const },
  { icon: CalendarDays, titleKey: "step2title" as const, descKey: "step2desc" as const },
  { icon: Bell, titleKey: "step3title" as const, descKey: "step3desc" as const },
];

export function Onboarding() {
  const { settings, updateSettings } = useApp();
  const { t } = useI18n();
  const [step, setStep] = useState(0);

  if (settings.onboardingCompleted) return null;

  const current = steps[step];
  const Icon = current.icon;

  const finish = async () => {
    await updateSettings({ ...settings, onboardingCompleted: true });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0c1a14]/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <RefCard className="w-full max-w-md space-y-6 p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-primary">
            <Icon className="h-8 w-8" aria-hidden />
          </div>
          <div>
            <h2 id="onboarding-title" className="font-headline-lg text-lg font-bold">
              {t.onboarding[current.titleKey]}
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant">{t.onboarding[current.descKey]}</p>
          </div>
        </div>

        <div className="flex justify-center gap-2" aria-hidden>
          {steps.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-2 w-2 rounded-full",
                i === step ? "bg-primary" : "bg-outline-variant"
              )}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={finish} className="btn-outline flex-1 cursor-pointer">
            {t.onboarding.skip}
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="btn-primary flex-1 cursor-pointer"
            >
              {t.onboarding.next}
            </button>
          ) : (
            <button type="button" onClick={finish} className="btn-primary flex-1 cursor-pointer">
              {t.onboarding.finish}
            </button>
          )}
        </div>
      </RefCard>
    </div>
  );
}