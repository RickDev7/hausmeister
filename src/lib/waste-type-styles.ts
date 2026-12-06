import type { CollectionType } from "@/types";

/** Modificador CSS partilhado (banner, cards da home, calendário). */
export function wasteTypeCssModifier(type: CollectionType | string): string {
  switch (type) {
    case "biomuell":
      return "bio";
    case "papier":
      return "paper";
    case "gelbe_tonne":
      return "yellow";
    case "restmuell":
      return "rest";
    case "glas":
      return "glass";
    case "sondermuell":
      return "special";
    default:
      return "rest";
  }
}

export function wasteTypeHomeCardClass(type: CollectionType | string): string {
  return `home-today-card--${wasteTypeCssModifier(type)}`;
}

export function wasteTypeRowAccentClass(type: CollectionType | string): string {
  return `collection-row-accent collection-row-accent--${wasteTypeCssModifier(type)}`;
}

export function wasteTypeAccentClass(type: CollectionType | string): string {
  switch (type) {
    case "papier":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-100";
    case "biomuell":
      return "bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100";
    case "gelbe_tonne":
      return "bg-yellow-100 text-yellow-900 dark:bg-yellow-950/50 dark:text-yellow-100";
    case "restmuell":
      return "bg-slate-300 text-slate-900 dark:bg-slate-800 dark:text-slate-100";
    case "sondermuell":
      return "bg-orange-100 text-orange-900 dark:bg-orange-950/50 dark:text-orange-100";
    case "glas":
      return "bg-teal-100 text-teal-900 dark:bg-teal-950/50 dark:text-teal-100";
    default:
      return "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100";
  }
}

export function wasteTypeDotClass(type: CollectionType | string): string {
  switch (type) {
    case "papier":
      return "bg-blue-600";
    case "biomuell":
      return "bg-amber-900";
    case "gelbe_tonne":
      return "bg-yellow-500";
    case "restmuell":
      return "bg-slate-600";
    case "sondermuell":
      return "bg-orange-500";
    case "glas":
      return "bg-teal-500";
    default:
      return "bg-slate-500";
  }
}