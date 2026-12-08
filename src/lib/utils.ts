import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Inscriptions closes à partir du 10 décembre 2026, 00 h (heure d'Abidjan). L'API applique la même règle.
export const INSCRIPTIONS_CLOSES = Date.now() >= Date.UTC(2026, 11, 10);
export const LIBELLE_CLOS = "RDV l'année prochaine";
