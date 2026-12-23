import { Eye, UserPlus } from "lucide-react";
import type { Ocupacion } from "../types";
import { botonSecundarioClass, formatoPorcentaje, tarjetaClass } from "../ui";

interface SalonCardProps {
  salon: Ocupacion;
  /** Solo pintura: quién está en alerta lo decidió GET /panel-aforo. */
  enAlerta: boolean;
  onVerDetalle: (salon: Ocupacion) => void;
  onRegistrarAcceso: (salonId: string) => void;
}

/** Una tarjeta de GET /salones (H4). No calcula ocupación: solo la muestra. */
export function SalonCard({
  salon,
  enAlerta,
  onVerDetalle,
  onRegistrarAcceso,
}: SalonCardProps) {
  const porcentajeVisible = Math.min(
    100,
    Math.max(0, Math.round(salon.porcentaje)),
  );

  return (
    <article
      className={`${tarjetaClass} ${enAlerta ? "border-red-300" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{salon.nombre}</h3>
          <p className="text-sm text-slate-500">
            Capacidad: {salon.capacidad}
            
          </p>
          <p className="text-sm text-slate-500">
            Porcentaje de aviso:{" "}
            {salon.pctAviso === null
              ? "sin umbral"
              : formatoPorcentaje(salon.pctAviso)}
          </p>
        </div>
        {enAlerta && (
          <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800">
            En alerta
          </span>
        )}
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900">
        {formatoPorcentaje(salon.porcentaje)}
        <span className="ml-2 text-sm font-normal text-slate-500">
          {salon.ocupados} ocupados · cupo {salon.cupo}
        </span>
      </p>

      <div
        role="progressbar"
        aria-label="Ocupación del salón"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcentajeVisible}
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full ${enAlerta ? "bg-red-500" : "bg-sky-500"}`}
          style={{ width: `${porcentajeVisible}%` }}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-500">Ingresos</dt>
          <dd className="font-medium text-slate-900">{salon.ingresos}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Salidas</dt>
          <dd className="font-medium text-slate-900">{salon.salidas}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className={botonSecundarioClass}
          onClick={() => onVerDetalle(salon)}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Ver detalle
        </button>
        <button
          type="button"
          className={botonSecundarioClass}
          onClick={() => onRegistrarAcceso(salon.salonId)}
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Registrar acceso
        </button>
      </div>
    </article>
  );
}
