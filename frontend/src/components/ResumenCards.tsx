import { Building2, Gauge } from "lucide-react";
import type { Resumen } from "../types";
import { formatoPuntos, tarjetaClass } from "../ui";

interface ResumenCardsProps {
  resumen: Resumen | null;
}

/**
 * GET /resumen-aforo, tal cual lo devuelve la vista v_resumen_aforo.
 * La página no recalcula la alerta: B (80 % = umbral 80) y C (umbral
 * NULL) no suman porque así lo decidió el backend (RN-04 y RN-05).
 */
export function ResumenCards({ resumen }: ResumenCardsProps) {
  return (
    <section
      aria-labelledby="titulo-resumen"
      className="grid gap-4 sm:grid-cols-2"
    >
      <div className={tarjetaClass}>
        <div className="flex items-center gap-2 text-slate-500">
          <Building2 className="h-5 w-5" aria-hidden="true" />
          <h2 id="titulo-resumen" className="text-sm font-medium">
            Salones en alerta hoy
          </h2>
        </div>
        <p className="mt-2 text-4xl font-bold text-slate-900">
          {resumen === null ? "—" : resumen.salonesEnAlerta}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Superaron estrictamente su porcentaje de aviso.
        </p>
      </div>

      <div className={tarjetaClass}>
        <div className="flex items-center gap-2 text-slate-500">
          <Gauge className="h-5 w-5" aria-hidden="true" />
          <p className="text-sm font-medium">Brecha total</p>
        </div>
        <p className="mt-2 text-4xl font-bold text-slate-900">
          {resumen === null ? "—" : formatoPuntos(resumen.brechaTotal)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Suma de las brechas solo de los salones en alerta.
        </p>
      </div>
    </section>
  );
}
