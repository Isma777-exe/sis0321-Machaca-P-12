import { Activity, CircleCheck, TriangleAlert } from "lucide-react";
import type { Salud } from "../types";

interface SaludBadgeProps {
  salud: Salud | null;
  error: string | null;
}

/** Indicador de GET /salud, traducido a lenguaje para el administrador. */
export function SaludBadge({ salud, error }: SaludBadgeProps) {
  if (error !== null) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-sm font-medium text-red-800">
        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
        API no disponible
      </span>
    );
  }

  if (salud === null) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
        <Activity className="h-4 w-4" aria-hidden="true" />
        Comprobando la API…
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
      <CircleCheck className="h-4 w-4" aria-hidden="true" />
      API operativa · PostgreSQL {salud.postgres}
    </span>
  );
}
