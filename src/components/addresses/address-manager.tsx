"use client";

import { useState, useRef } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { saveAddress } from "@/lib/db";
import { reimportAddress, removeAddress, importMultipleAddresses, filterIcsFiles } from "@/lib/services/address-service";
import type { Address } from "@/types";
import { WebcalImport } from "@/components/addresses/webcal-import";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { RefCard, SectionTitle } from "@/components/ui/ref-card";

export function AddressManager() {
  const { addresses, collections, loading, refresh } = useApp();
  const { t } = useI18n();
  const [editing, setEditing] = useState<Address | null>(null);
  const [editName, setEditName] = useState("");
  const [deleting, setDeleting] = useState<Address | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getEventCount = (addressId: string) =>
    collections.filter((c) => c.addressId === addressId).length;

  const handleEdit = (address: Address) => {
    setMenuOpen(null);
    setEditing(address);
    setEditName(address.name);
  };

  const saveEdit = async () => {
    if (!editing || !editName.trim()) return;
    setSaving(true);
    try {
      await saveAddress({
        ...editing,
        name: editName.trim(),
        updatedAt: new Date().toISOString(),
      });
      setEditing(null);
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await removeAddress(deleting.id);
      setDeleting(null);
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleReimport = async (address: Address, file: File) => {
    setMenuOpen(null);
    await reimportAddress(address, file);
    await refresh();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const icsFiles = filterIcsFiles(files);
    if (icsFiles.length === 0) return;
    setSaving(true);
    try {
      await importMultipleAddresses(icsFiles);
      await refresh();
    } finally {
      setSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".ics,text/calendar"
        multiple
        className="hidden"
        onChange={handleFileUpload}
      />

      <ImportActions>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={saving}
          className="btn-primary w-full cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden>
            add
          </span>
          {t.addresses.import}
        </button>
        <WebcalImport variant="outline" />
      </ImportActions>

      {addresses.length === 0 ? (
        <RefCard className="space-y-3 p-8 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant" aria-hidden>
            location_off
          </span>
          <p className="font-semibold text-on-surface">{t.addresses.empty}</p>
          <p className="text-sm text-on-surface-variant">{t.addresses.emptyHint}</p>
        </RefCard>
      ) : (
        <section className="space-y-3">
          <SectionTitle>{t.addresses.title}</SectionTitle>
          <div className="space-y-3">
            {addresses.map((address) => {
              const count = getEventCount(address.id);
              const menuId = address.id;
              return (
                <RefCard key={address.id} className="relative p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
                      <span className="material-symbols-outlined" aria-hidden>
                        calendar_month
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-on-surface">{address.name}</h3>
                      <p className="text-sm text-on-surface-variant">
                        {count} {t.addresses.collections}
                      </p>
                    </div>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMenuOpen(menuOpen === menuId ? null : menuId)}
                        className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
                        aria-label={t.addresses.edit}
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {menuOpen === menuId && (
                        <AddressMenu
                          onEdit={() => handleEdit(address)}
                          onDelete={() => {
                            setMenuOpen(null);
                            setDeleting(address);
                          }}
                          onReimport={(file) => handleReimport(address, file)}
                          t={t}
                        />
                      )}
                    </div>
                  </div>
                </RefCard>
              );
            })}
          </div>
        </section>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="address-edit-dialog">
          <DialogHeader>
            <DialogTitle>{t.addresses.edit}</DialogTitle>
            <DialogDescription>{t.addresses.editDescription}</DialogDescription>
          </DialogHeader>
          <form
            className="flex w-full min-w-0 flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void saveEdit();
            }}
          >
            <div className="flex w-full min-w-0 flex-col gap-2">
              <Label htmlFor="edit-name">{t.addresses.addressNameLabel}</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                autoComplete="off"
                className="min-h-12 w-full min-w-0 text-base"
              />
            </div>
            <button
              type="submit"
              disabled={!editName.trim() || saving}
              className="btn-primary flex h-12 min-h-12 w-full cursor-pointer items-center justify-center text-center"
            >
              {t.addresses.save}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="address-edit-dialog">
          <DialogHeader>
            <DialogTitle>{t.addresses.delete}</DialogTitle>
            <DialogDescription>
              {deleting && t.addresses.deleteDescription.replace("{name}", deleting.name)}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="btn-outline flex-1 cursor-pointer">
              {t.addresses.cancel}
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={saving}
              className="flex-1 rounded-xl bg-error py-3 font-semibold text-on-error cursor-pointer"
            >
              {t.addresses.deleteBtn}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ImportActions({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>;
}

function AddressMenu({
  onEdit,
  onDelete,
  onReimport,
  t,
}: {
  onEdit: () => void;
  onDelete: () => void;
  onReimport: (file: File) => void;
  t: ReturnType<typeof useI18n>["t"];
}) {
  return (
    <div className="absolute right-0 top-10 z-20 min-w-[160px] overflow-hidden rounded-xl border border-outline-variant bg-surface py-1 shadow-lg">
      <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-surface-container-low">
        <input
          type="file"
          accept=".ics,text/calendar"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onReimport(file);
            e.target.value = "";
          }}
        />
        {t.addresses.reimport}
      </label>
      <button
        type="button"
        onClick={onEdit}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface-container-low cursor-pointer"
      >
        <Pencil className="h-4 w-4" />
        {t.addresses.edit}
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-error hover:bg-error-container/30 cursor-pointer"
      >
        <Trash2 className="h-4 w-4" />
        {t.addresses.deleteBtn}
      </button>
    </div>
  );
}