import { TriangleAlert } from "lucide-react";
import type { Alerta } from "../types";
import {
  formatoPorcentaje,
  formatoPuntos,
  tarjetaClass,
  textoSecundarioClass,
  tituloSeccionClass,
} from "../ui";

interface PanelAlertasProps {
  /** Lista ordenada por brecha descendente (GET /panel-aforo). */
  alertas: Alerta[];
  /** Total del contrato GET /alertas-aforo, para el encabezado. */
  total: number | null;
}

/**
 * Panel H7. El orden y la exclusión de igualdad/NULL vienen dados por
 * el backend: aquí solo se pinta el resultado, no se vuelve a decidir
 * quién está en alerta.
 */
export function PanelAlertas({ alertas, total }: PanelAlertasProps) {
  return (
    <section aria-labelledby="titulo-panel" className={tarjetaClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-panel" className={tituloSeccionClass}>
          Panel de alertas
        </h2>
        <p className={textoSecundarioClass}>
          {total === null
            ? "total según /alertas-aforo: —"
            : `${total} en alerta, primero la mayor brecha`}
        </p>
      </div>

      {alertas.length === 0 ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Ningún salón supera hoy su umbral. No hay control de acceso urgente.
        </p>
      ) : (
        <ol className="mt-4 divide-y divide-slate-100">
          {alertas.map((alerta) => (
            <li
              key={alerta.salonId}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="flex items-center gap-2 font-medium text-slate-900">
                  <TriangleAlert
                    className="h-4 w-4 text-red-600"
                    aria-hidden="true"
                  />
                  {alerta.nombre}
                </p>
                <p className="text-sm text-slate-500">
                  {alerta.ocupados} de {alerta.capacidad} ocupados (
                  {formatoPorcentaje(alerta.porcentaje)}, aviso al{" "}
                  {formatoPorcentaje(alerta.pctAviso)})
                </p>
              </div>
              <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-sm font-semibold text-red-800">
                Brecha {formatoPuntos(alerta.brecha)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
