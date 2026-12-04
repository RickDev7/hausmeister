import type { CollectionType } from "@/types";

export function wasteTypeAccentClass(type: CollectionType | string): string {
  switch (type) {
    case "papier":
      return "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-200";
    case "biomuell":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "gelbe_tonne":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200";
    case "restmuell":
      return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
    case "sondermuell":
      return "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-200";
    case "glas":
      return "bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200";
    default:
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
  }
}

export function wasteTypeDotClass(type: CollectionType | string): string {
  switch (type) {
    case "papier":
      return "bg-blue-500";
    case "biomuell":
      return "bg-emerald-600";
    case "gelbe_tonne":
      return "bg-amber-400";
    case "restmuell":
      return "bg-slate-400";
    case "sondermuell":
      return "bg-orange-500";
    case "glas":
      return "bg-teal-500";
    default:
      return "bg-emerald-500";
  }
}