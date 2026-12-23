import { useState } from "react";
import type { FormEvent } from "react";
import { api, mensajeDe } from "../api";
import {
  botonPrimarioClass,
  errorClass,
  exitoClass,
  inputClass,
  labelClass,
} from "../ui";

interface CambiarAvisoFormProps {
  salonId: string;
  /** Recargar todo: el panel y el resumen pueden cambiar al tocar el umbral. */
  onCambiado: () => Promise<void>;
}

/**
 * PATCH /salones/{id}/aviso (H5).
 * Enviar `pctAviso: null` desactiva el umbral (RN-05). Nota honesta:
 * el DTO de ocupación no devuelve el umbral actual, así que este
 * formulario no puede mostrar el valor vigente; sí puede fijarlo o quitarlo.
 */
export function CambiarAvisoForm({
  salonId,
  onCambiado,
}: CambiarAvisoFormProps) {
  const [avisoTexto, setAvisoTexto] = useState("");
  const [sinUmbral, setSinUmbral] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setExito(null);

    let pctAviso: number | null = null;
    if (!sinUmbral) {
      pctAviso = Number(avisoTexto.replace(",", "."));
      if (avisoTexto.trim() === "" || !(pctAviso > 0) || pctAviso > 100) {
        setError("Escribe un porcentaje mayor a 0 y menor o igual 100, o marca “sin umbral”.");
        return;
      }
    }

    setEnviando(true);
    try {
      await api.cambiarAviso(salonId, { pctAviso });
      setExito(
        sinUmbral
          ? "Umbral desactivado: este salón ya no genera alertas."
          : `Umbral actualizado a ${pctAviso} %.`,
      );
      setAvisoTexto("");
      setSinUmbral(false);
      await onCambiado();
    } catch (errorDesconocido) {
      setError(mensajeDe(errorDesconocido));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
      <div>
        <label htmlFor="aviso-porcentaje" className={labelClass}>
          Nuevo porcentaje de aviso
        </label>
        <input
          id="aviso-porcentaje"
          className={inputClass}
          value={avisoTexto}
          onChange={(evento) => setAvisoTexto(evento.target.value)}
          inputMode="decimal"
          placeholder="80"
          disabled={enviando || sinUmbral}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={sinUmbral}
          onChange={(evento) => setSinUmbral(evento.target.checked)}
          disabled={enviando}
        />
        Sin umbral (enviar null y dejar de alertar)
      </label>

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

      <button type="submit" className={botonPrimarioClass} disabled={enviando}>
        {enviando ? "Guardando…" : "Guardar umbral"}
      </button>
    </form>
  );
}
