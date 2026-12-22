import { useState } from "react";
import type { FormEvent } from "react";
import { api, mensajeDe } from "../api";
import type { Ocupacion, TipoAcceso } from "../types";
import {
  botonPrimarioClass,
  errorClass,
  exitoClass,
  formatoPorcentaje,
  inputClass,
  labelClass,
  tarjetaClass,
  tituloSeccionClass,
} from "../ui";

interface AccesoFormProps {
  salones: Ocupacion[];
  salonId: string;
  onSalonIdChange: (salonId: string) => void;
  /** Recargar todo después de registrar (saldo, panel y resumen cambian). */
  onRegistrado: () => Promise<void>;
}

/**
 * POST /accesos (H2 ingreso / H3 salida).
 * El frontend solo anticipa la forma; la regla de rechazo RN-02 la
 * deciden el dominio y el trigger. Un 409 llega con su `title`.
 */
export function AccesoForm({
  salones,
  salonId,
  onSalonIdChange,
  onRegistrado,
}: AccesoFormProps) {
  const [tipo, setTipo] = useState<TipoAcceso>("ingreso");
  const [cantidadTexto, setCantidadTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setExito(null);

    const cantidad = Number(cantidadTexto);
    if (salonId === "") {
      setError("Primero crea o selecciona un salón.");
      return;
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setError("La cantidad debe ser un entero mayor que 0.");
      return;
    }

    setEnviando(true);
    try {
      const ocupacion = await api.registrarAcceso({
        salonId,
        tipo,
        cantidad,
      });
      setExito(
        `Acceso registrado: ${ocupacion.nombre} quedó con ` +
          `${ocupacion.ocupados} ocupados (${formatoPorcentaje(ocupacion.porcentaje)}).`,
      );
      setCantidadTexto("");
      await onRegistrado();
    } catch (errorDesconocido) {
      // 409 de aforo excedido o de salida inválida; 400/404 según el caso.
      setError(mensajeDe(errorDesconocido));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section
      id="registro-acceso"
      aria-labelledby="titulo-acceso"
      className={`${tarjetaClass} scroll-mt-6`}
    >
      <h2 id="titulo-acceso" className={tituloSeccionClass}>
        Registrar acceso
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Un ingreso que supere la capacidad o una salida mayor que la ocupación
        serán rechazados sin guardar nada.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div>
          <label htmlFor="acceso-salon" className={labelClass}>
            Salón
          </label>
          <select
            id="acceso-salon"
            className={inputClass}
            value={salonId}
            onChange={(evento) => onSalonIdChange(evento.target.value)}
            disabled={enviando || salones.length === 0}
          >
            {salones.length === 0 && <option value="">Sin salones</option>}
            {salones.map((salon) => (
              <option key={salon.salonId} value={salon.salonId}>
                {salon.nombre} — {salon.ocupados}/{salon.capacidad}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className={labelClass}>Tipo de acceso</legend>
          <div className="mt-2 flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="radio"
                name="tipo-acceso"
                value="ingreso"
                checked={tipo === "ingreso"}
                onChange={() => setTipo("ingreso")}
                disabled={enviando}
              />
              Ingreso
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="radio"
                name="tipo-acceso"
                value="salida"
                checked={tipo === "salida"}
                onChange={() => setTipo("salida")}
                disabled={enviando}
              />
              Salida
            </label>
          </div>
        </fieldset>

        <div>
          <label htmlFor="acceso-cantidad" className={labelClass}>
            Cantidad de personas
          </label>
          <input
            id="acceso-cantidad"
            className={inputClass}
            value={cantidadTexto}
            onChange={(evento) => setCantidadTexto(evento.target.value)}
            inputMode="numeric"
            placeholder="20"
            disabled={enviando}
          />
        </div>

        {error !== null && (
          <p role="alert" className={errorClass}>
            {error}
          </p>
        )}
        {exito !== null && (
          <p role="status" className={exitoClass}>
            {exito}
          </p>
        )}

        <button
          type="submit"
          className={botonPrimarioClass}
          disabled={enviando || salones.length === 0}
        >
          {enviando ? "Registrando…" : "Registrar acceso"}
        </button>
      </form>
    </section>
  );
}
