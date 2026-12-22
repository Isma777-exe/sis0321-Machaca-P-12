import type {
  AlertasRespuesta,
  Alerta,
  CambiarAvisoRequest,
  CrearSalonRequest,
  Indice,
  Ocupacion,
  Problema,
  RegistrarAccesoRequest,
  Resumen,
  Salud,
} from "./types";

/**
 * Dirección de la API vista desde el navegador.
 * En desarrollo (y en el Compose de aula) la API está publicada en el
 * host en http://localhost:8080. `localhost` 
 * 
 * Se resuelve en la máquina
 * del usuario, NO dentro de la red de contenedores: por eso aquí no se
 * usa el nombre de servicio `api`.
 *
 * Solo las variables con prefijo VITE_ llegan al código del navegador.
 */
const baseUrl = (
  import.meta.env.VITE_API_URL as string | undefined
)?.replace(/\/$/, "") ?? "http://localhost:8080";

/** Error con el código HTTP y el ProblemDetails, para mostrar `title`. */
export class ApiError extends Error {
  readonly status: number;
  readonly problema: Problema;

  constructor(status: number, problema: Problema) {
    super(problema.title ?? `La API respondió HTTP ${status}.`);
    this.name = "ApiError";
    this.status = status;
    this.problema = problema;
  }
}

function mensajeDe(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado.";
}

export { mensajeDe };

async function peticion<T>(
  ruta: string,
  init?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const opciones: RequestInit = { ...init };

  // Content-Type solo cuando hay cuerpo: así un GET sigue siendo simple.
  if (init?.body !== undefined) {
    opciones.headers = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };
  }
  if (signal !== undefined) opciones.signal = signal;

  let respuesta: Response;
  try {
    respuesta = await fetch(`${baseUrl}${ruta}`, opciones);
  } catch (error) {
    
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    
    throw new Error(
      "No se pudo contactar la API. Revisa que esté corriendo en " +
        `${baseUrl} y que CORS permita el origen del frontend.`,
    );
  }

  if (!respuesta.ok) {
    const texto = await respuesta.text();
    let problema: Problema = {};
    try {
      problema = JSON.parse(texto) as Problema;
    } catch {
      problema = texto ? { title: texto } : {};
    }
    throw new ApiError(respuesta.status, problema);
  }

  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

/** Centralizacion de las peticiones a la API. */
export const api = {
  getIndice: (signal?: AbortSignal) => peticion<Indice>("/", undefined, signal),

  getSalud: (signal?: AbortSignal) =>
    peticion<Salud>("/salud", undefined, signal),

  getSalones: (signal?: AbortSignal) =>
    peticion<Ocupacion[]>("/salones", undefined, signal),

  getOcupacion: (salonId: string, signal?: AbortSignal) =>
    peticion<Ocupacion>(`/salones/${salonId}/ocupacion`, undefined, signal),

  crearSalon: (datos: CrearSalonRequest) =>
    peticion<Ocupacion>("/salones", {
      method: "POST",
      body: JSON.stringify(datos),
    }),

  registrarAcceso: (datos: RegistrarAccesoRequest) =>
    peticion<Ocupacion>("/accesos", {
      method: "POST",
      body: JSON.stringify(datos),
    }),

  cambiarAviso: (salonId: string, datos: CambiarAvisoRequest) =>
    peticion<Ocupacion>(`/salones/${salonId}/aviso`, {
      method: "PATCH",
      body: JSON.stringify(datos),
    }),

  getAlertas: (signal?: AbortSignal) =>
    peticion<AlertasRespuesta>("/alertas-aforo", undefined, signal),

  getPanel: (signal?: AbortSignal) =>
    peticion<Alerta[]>("/panel-aforo", undefined, signal),

  getResumen: (signal?: AbortSignal) =>
    peticion<Resumen>("/resumen-aforo", undefined, signal),
};
