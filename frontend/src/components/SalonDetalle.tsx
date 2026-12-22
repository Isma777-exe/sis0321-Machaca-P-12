import type { Ocupacion } from "../types";
import { formatoPorcentaje, tarjetaClass, tituloSeccionClass } from "../ui";
import { CambiarAvisoForm } from "./CambiarAvisoForm";

interface SalonDetalleProps {
  salon: Ocupacion;
  onCambiado: () => Promise<void>;
}

/**
 * Detalle obtenido con GET /salones/{id}/ocupacion (H4).
 * Incluye el formulario de umbral (H5). La `key` con el id, puesta por
 * App, renueva el estado local del formulario al cambiar de salón.
 */
export function SalonDetalle({ salon, onCambiado }: SalonDetalleProps) {
  return (
    <section aria-labelledby="titulo-detalle" className={tarjetaClass}>
      <h2 id="titulo-detalle" className={tituloSeccionClass}>
        Detalle · {salon.nombre}
      </h2>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-slate-500">Ocupación</dt>
          <dd className="text-base font-semibold text-slate-900">
            {salon.ocupados} ({formatoPorcentaje(salon.porcentaje)})
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Cupo disponible</dt>
          <dd className="text-base font-semibold text-slate-900">
            {salon.cupo}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Ingresos</dt>
          <dd className="text-base font-semibold text-slate-900">
            {salon.ingresos}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Salidas</dt>
          <dd className="text-base font-semibold text-slate-900">
            {salon.salidas}
          </dd>
        </div>
      </dl>

      <CambiarAvisoForm salonId={salon.salonId} onCambiado={onCambiado} />
    </section>
  );
}
