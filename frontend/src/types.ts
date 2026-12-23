/** Respuesta de GET /salones y de POST /accesos (vista v_ocupacion). */
export interface Ocupacion {
  salonId: string;
  nombre: string;
  capacidad: number;
  ingresos: number;
  salidas: number;
  ocupados: number;
  porcentaje: number;
  cupo: number;
  /** `null` = sin umbral de aviso (RN-05). */
  pctAviso: number | null;
}

/** Fila de GET /panel-aforo y de GET /alertas-aforo (vista v_alerta_aforo). */
export interface Alerta {
  salonId: string;
  nombre: string;
  capacidad: number;
  ocupados: number;
  porcentaje: number;
  pctAviso: number;
  brecha: number;
}

/** Respuesta de GET /resumen-aforo (vista v_resumen_aforo). */
export interface Resumen {
  salonesEnAlerta: number;
  brechaTotal: number;
}

/** Respuesta de GET /alertas-aforo: no es un array directo. */
export interface AlertasRespuesta {
  total: number;
  alertas: Alerta[];
}

/** Respuesta de GET /salud. */
export interface Salud {
  estado: string;
  postgres: string;
}

/** Respuesta de GET / (índice de rutas de la API). */
export interface Indice {
  proyecto: string;
  curso: string;
  rutas: string[];
}

/** Cuerpo de POST /salones. `pctAviso: null` significa “sin umbral”. */
export interface CrearSalonRequest {
  nombre: string;
  capacidad: number;
  pctAviso: number | null;
}

export type TipoAcceso = "ingreso" | "salida";

/** Cuerpo de POST /accesos. */
export interface RegistrarAccesoRequest {
  salonId: string;
  tipo: TipoAcceso;
  cantidad: number;
}

/** Cuerpo de PATCH /salones/{id}/aviso. */
export interface CambiarAvisoRequest {
  pctAviso: number | null;
}

/**Problem details */
export interface Problema {
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
  [clave: string]: unknown;
}