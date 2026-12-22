import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, mensajeDe } from "./api";
import type { Alerta, Indice, Ocupacion, Resumen, Salud } from "./types";
import {
  botonSecundarioClass,
  errorClass,
  tarjetaClass,
  textoSecundarioClass,
  tituloSeccionClass,
} from "./ui";
import { AccesoForm } from "./components/AccesoForm";
import { CrearSalonForm } from "./components/CrearSalonForm";
import { PanelAlertas } from "./components/PanelAlertas";
import { ResumenCards } from "./components/ResumenCards";
import { SalonCard } from "./components/SalonCard";
import { SalonDetalle } from "./components/SalonDetalle";
import { SaludBadge } from "./components/SaludBadge";

/**
 * Pantalla única del salón.
 *
 * App posee el estado global de la pantalla (salones, panel, resumen,
 * salud) y una sola función `cargarDatos`. Después de cada mutación
 * (crear, acceso, umbral) se vuelve a cargar todo desde la API: el
 * servidor es la fuente de verdad y no se inventan saldos en React.
 */
export default function App() {
  const [salones, setSalones] = useState<Ocupacion[]>([]);
  const [panel, setPanel] = useState<Alerta[]>([]);
  const [totalAlertas, setTotalAlertas] = useState<number | null>(null);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [salud, setSalud] = useState<Salud | null>(null);
  const [indice, setIndice] = useState<Indice | null>(null);

  const [cargando, setCargando] = useState(true);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);

  const [salonDetalle, setSalonDetalle] = useState<Ocupacion | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [accesoSalonId, setAccesoSalonId] = useState("");

  const cargarDatos = useCallback(async (signal?: AbortSignal) => {
    // Sin setState sincrónico al entrar: el estado inicial ya es
    // `cargando = true` y el botón Actualizar sí lo vuelve a activar.
    try {
      const [salonesResp, resumenResp, panelResp, alertasResp, saludResp, indiceResp] =
        await Promise.all([
          api.getSalones(signal),
          api.getResumen(signal),
          api.getPanel(signal),
          api.getAlertas(signal),
          api.getSalud(signal),
          api.getIndice(signal),
        ]);

      setErrorGlobal(null);
      setSalones(salonesResp);
      setResumen(resumenResp);
      setPanel(panelResp);
      setTotalAlertas(alertasResp.total);
      setSalud(saludResp);
      setIndice(indiceResp);
      setAccesoSalonId((anterior) =>
        salonesResp.some((salon) => salon.salonId === anterior)
          ? anterior
          : (salonesResp[0]?.salonId ?? ""),
      );
    } catch (errorDesconocido) {
      if (
        errorDesconocido instanceof DOMException &&
        errorDesconocido.name === "AbortError"
      ) {
        return;
      }
      setErrorGlobal(mensajeDe(errorDesconocido));
      setSalud(null);
    }
    if (signal?.aborted !== true) setCargando(false);
  }, []);

  useEffect(() => {
    const controlador = new AbortController();
    void cargarDatos(controlador.signal);
    return () => controlador.abort();
  }, [cargarDatos]);

  const refrescar = useCallback(async () => {
    setCargando(true);
    await cargarDatos();
  }, [cargarDatos]);

  // Solo para pintar la insignia "En alerta": la lista viene del backend.
  const idsEnAlerta = useMemo(
    () => new Set(panel.map((alerta) => alerta.salonId)),
    [panel],
  );

  async function verDetalle(salon: Ocupacion) {
    setCargandoDetalle(true);
    setErrorGlobal(null);
    try {
      setSalonDetalle(await api.getOcupacion(salon.salonId));
    } catch (errorDesconocido) {
      setErrorGlobal(mensajeDe(errorDesconocido));
    } finally {
      setCargandoDetalle(false);
    }
  }

  function registrarDesdeTarjeta(salonId: string) {
    setAccesoSalonId(salonId);
    document
      .getElementById("registro-acceso")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Control de aforo
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              ¿Qué salones requieren hoy control de acceso por proximidad al
              aforo?
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SaludBadge salud={salud} error={errorGlobal} />
            <button
              type="button"
              className={botonSecundarioClass}
              onClick={() => void refrescar()}
              disabled={cargando}
            >
              <RefreshCw
                className={`h-4 w-4 ${cargando ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Actualizar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {errorGlobal !== null && (
          <p role="alert" className={errorClass}>
            {errorGlobal}
          </p>
        )}

        {cargando && salones.length === 0 && resumen === null && (
          <p className={textoSecundarioClass}>Cargando salones…</p>
        )}

        <ResumenCards resumen={resumen} />

        <PanelAlertas alertas={panel} total={totalAlertas} />

        <section aria-labelledby="titulo-salones">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="titulo-salones" className={tituloSeccionClass}>
              Salones
            </h2>
            <p className={textoSecundarioClass}>
              {salones.length} registrado{salones.length === 1 ? "" : "s"} ·
              saldo derivado de los accesos (RN-01)
            </p>
          </div>

          {salones.length === 0 && !cargando ? (
            <p className={`${tarjetaClass} mt-4`}>
              Todavía no hay salones. Crea el primero con el formulario de
              abajo.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {salones.map((salon) => (
                <SalonCard
                  key={salon.salonId}
                  salon={salon}
                  enAlerta={idsEnAlerta.has(salon.salonId)}
                  onVerDetalle={(s) => void verDetalle(s)}
                  onRegistrarAcceso={registrarDesdeTarjeta}
                />
              ))}
            </div>
          )}
        </section>

        {cargandoDetalle && <p className={textoSecundarioClass}>Cargando detalle…</p>}
        {salonDetalle !== null && (
          <SalonDetalle
            key={salonDetalle.salonId}
            salon={salonDetalle}
            onCambiado={refrescar}
          />
        )}

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <CrearSalonForm onCreado={refrescar} />
          <AccesoForm
            salones={salones}
            salonId={accesoSalonId}
            onSalonIdChange={setAccesoSalonId}
            onRegistrado={refrescar}
          />
        </div>

        <footer className="pb-4">
          <details className={tarjetaClass}>
            <summary className="cursor-pointer text-sm font-medium text-slate-700">
              Diagnóstico de la API (GET /)
            </summary>
            {indice === null ? (
              <p className={`mt-3 ${textoSecundarioClass}`}>
                Sin respuesta del índice de rutas.
              </p>
            ) : (
              <>
                <p className={`mt-3 ${textoSecundarioClass}`}>
                  {indice.proyecto} · {indice.curso}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {indice.rutas.map((ruta) => (
                    <li key={ruta}>{ruta}</li>
                  ))}
                </ul>
              </>
            )}
          </details>
        </footer>
      </main>
    </div>
  );
}
