/** UI Components
 * clases Reutilizables de tailwind
 * genera utilidades con nombres literales que escanean los archivos
 */
export const tarjetaClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

export const tituloSeccionClass = "text-lg font-semibold text-slate-900";

export const textoSecundarioClass = "text-sm text-slate-500";

export const botonPrimarioClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 " +
  "text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export const botonSecundarioClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 " +
  "text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 " +
  "placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100";

export const labelClass = "block text-sm font-medium text-slate-700";

export const errorClass =
  "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800";

export const exitoClass =
  "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800";

/** 90 -> "90,00 %" (formato estable, sin depender del idioma del sistema). */
export function formatoPorcentaje(valor: number): string {
  return `${valor.toFixed(2).replace(".", ",")} %`;
}

/** 10 -> "10,00 personas" para la brecha. */
export function formatoPuntos(valor: number): string {
  return `${valor.toFixed(2).replace(".", ",")} personas`;
}