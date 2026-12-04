"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { importFromWebcal } from "@/lib/services/address-service";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function WebcalImport({ variant = "default" }: { variant?: "default" | "outline" }) {
  const { refresh } = useApp();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    if (!url.trim() || !name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await importFromWebcal(url.trim(), name.trim());
      setOpen(false);
      setUrl("");
      setName("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.addresses.webcalError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "outline"
            ? "btn-outline w-full cursor-pointer"
            : "flex flex-1 items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface px-4 py-3 text-sm font-semibold text-on-surface cursor-pointer"
        }
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          link
        </span>
        {t.addresses.importWebcal}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.addresses.importWebcal}</DialogTitle>
            <DialogDescription>{t.addresses.webcalDescription}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webcal-url">{t.addresses.webcalUrlLabel}</Label>
              <Input
                id="webcal-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t.addresses.webcalUrlPlaceholder}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="webcal-name">{t.addresses.nameAddress}</Label>
              <Input
                id="webcal-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.addresses.webcalNamePlaceholder}
              />
            </div>
            {error && <p className="text-sm text-error">{error}</p>}
            <button
              type="button"
              onClick={handleImport}
              disabled={!url.trim() || !name.trim() || loading}
              className="w-full bg-primary text-on-primary font-headline-md py-sm rounded-lg flex items-center justify-center cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.addresses.importBtn}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

