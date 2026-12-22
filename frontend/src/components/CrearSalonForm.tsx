import { useState } from "react";
import type { FormEvent } from "react";
import { api, mensajeDe } from "../api";
import {
  botonPrimarioClass,
  errorClass,
  exitoClass,
  inputClass,
  labelClass,
  tarjetaClass,
  tituloSeccionClass,
} from "../ui";

interface CrearSalonFormProps {
  /** Recargar salones/panel/resumen después de crear. */
  onCreado: () => Promise<void>;
}

/** POST /salones (H1). Los inputs guardan texto: el número se convierte al enviar. */
export function CrearSalonForm({ onCreado }: CrearSalonFormProps) {
  const [nombre, setNombre] = useState("");
  const [capacidadTexto, setCapacidadTexto] = useState("");
  const [avisoTexto, setAvisoTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setExito(null);

    const capacidad = Number(capacidadTexto);
    const aviso = avisoTexto.trim();
    const pctAviso = aviso === "" ? null : Number(aviso.replace(",", "."));

    // Validación de ayuda (UX). La regla también la impone la API y la BD.
    if (nombre.trim() === "") {
      setError("El nombre del salón es obligatorio.");
      return;
    }
    if (!Number.isInteger(capacidad) || capacidad <= 0) {
      setError("La capacidad debe ser un entero mayor que 0.");
      return;
    }
    if (pctAviso !== null && (!(pctAviso > 0) || pctAviso > 100)) {
      setError("El aviso debe estar entre 0 y 100, o dejarse vacío (sin umbral).");
      return;
    }

    setEnviando(true);
    try {
      const creado = await api.crearSalon({
        nombre: nombre.trim(),
        capacidad,
        pctAviso,
      });
      setExito(
        `Salón “${creado.nombre}” creado con capacidad ${creado.capacidad}.`,
      );
      setNombre("");
      setCapacidadTexto("");
      setAvisoTexto("");
      await onCreado();
    } catch (errorDesconocido) {
      // 409 = nombre duplicado; 400 = forma inválida. Se muestra el title.
      setError(mensajeDe(errorDesconocido));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-crear-salon" className={tarjetaClass}>
      <h2 id="titulo-crear-salon" className={tituloSeccionClass}>
        Nuevo salón
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Nombre único. Si dejas el aviso vacío, el salón nace sin umbral.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div>
          <label htmlFor="nuevo-nombre" className={labelClass}>
            Nombre
          </label>
          <input
            id="nuevo-nombre"
            className={inputClass}
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder="Salón D"
            disabled={enviando}
          />
        </div>

        <div>
          <label htmlFor="nueva-capacidad" className={labelClass}>
            Capacidad
          </label>
          <input
            id="nueva-capacidad"
            className={inputClass}
            value={capacidadTexto}
            onChange={(evento) => setCapacidadTexto(evento.target.value)}
            inputMode="numeric"
            placeholder="100"
            disabled={enviando}
          />
        </div>

        <div>
          <label htmlFor="nuevo-aviso" className={labelClass}>
            Porcentaje de aviso (opcional)
          </label>
          <input
            id="nuevo-aviso"
            className={inputClass}
            value={avisoTexto}
            onChange={(evento) => setAvisoTexto(evento.target.value)}
            inputMode="decimal"
            placeholder="80"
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
          disabled={enviando}
        >
          {enviando ? "Guardando…" : "Crear salón"}
        </button>
      </form>
    </section>
  );
}
