/**
 * Maquina de estados de las ordenes de servicio (Patron State).
 * Define los estados, las transiciones validas y utilidades para la UI.
 */

export type EstadoOrden =
  | "RECIBIDO"
  | "EN_DIAGNOSTICO"
  | "ESPERA_REPUESTO"
  | "EN_REPARACION"
  | "LISTO"
  | "ENTREGADO"
  | "CANCELADO";

export const ESTADOS_ORDEN: EstadoOrden[] = [
  "RECIBIDO",
  "EN_DIAGNOSTICO",
  "ESPERA_REPUESTO",
  "EN_REPARACION",
  "LISTO",
  "ENTREGADO",
  "CANCELADO",
];

export const ESTADO_LABEL: Record<EstadoOrden, string> = {
  RECIBIDO: "Recibido",
  EN_DIAGNOSTICO: "En Diagnostico",
  ESPERA_REPUESTO: "En Espera de Repuesto",
  EN_REPARACION: "En Reparacion",
  LISTO: "Completado",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

/** Mapa de transiciones permitidas. */
export const TRANSICIONES_VALIDAS: Record<EstadoOrden, EstadoOrden[]> = {
  RECIBIDO: ["EN_DIAGNOSTICO", "CANCELADO"],
  EN_DIAGNOSTICO: ["ESPERA_REPUESTO", "EN_REPARACION", "LISTO", "CANCELADO"],
  ESPERA_REPUESTO: ["EN_REPARACION", "CANCELADO"],
  EN_REPARACION: ["LISTO", "ESPERA_REPUESTO", "CANCELADO"],
  LISTO: ["ENTREGADO"],
  ENTREGADO: [],
  CANCELADO: [],
};

export function esEstadoOrden(valor: string): valor is EstadoOrden {
  return (ESTADOS_ORDEN as string[]).includes(valor);
}

export function transicionesPermitidas(estado: string): EstadoOrden[] {
  return esEstadoOrden(estado) ? TRANSICIONES_VALIDAS[estado] : [];
}

export function puedeTransicionar(actual: string, nuevo: string): boolean {
  return transicionesPermitidas(actual).includes(nuevo as EstadoOrden);
}

export function esEstadoFinal(estado: string): boolean {
  return estado === "ENTREGADO" || estado === "CANCELADO";
}

/** Clases Tailwind para las etiquetas de estado. */
export const ESTADO_BADGE_CLASS: Record<EstadoOrden, string> = {
  RECIBIDO: "bg-green-100 text-green-700 border border-green-200",
  EN_DIAGNOSTICO: "bg-blue-100 text-blue-700 border border-blue-200",
  ESPERA_REPUESTO: "bg-violet-100 text-violet-700 border border-violet-200",
  EN_REPARACION: "bg-amber-100 text-amber-700 border border-amber-200",
  LISTO: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  ENTREGADO: "bg-slate-200 text-slate-700 border border-slate-300",
  CANCELADO: "bg-red-100 text-red-700 border border-red-200",
};

/** Colores para las barras de reportes. */
export const ESTADO_BAR_CLASS: Record<EstadoOrden, string> = {
  RECIBIDO: "bg-green-500",
  EN_DIAGNOSTICO: "bg-blue-500",
  ESPERA_REPUESTO: "bg-violet-500",
  EN_REPARACION: "bg-amber-500",
  LISTO: "bg-emerald-500",
  ENTREGADO: "bg-slate-400",
  CANCELADO: "bg-red-500",
};

/** Pasos del seguimiento publico (linea de progreso). */
export const PASOS_SEGUIMIENTO: EstadoOrden[] = [
  "RECIBIDO",
  "EN_DIAGNOSTICO",
  "EN_REPARACION",
  "LISTO",
  "ENTREGADO",
];

/** Indice del paso alcanzado para el stepper. */
export function indicePaso(estado: string): number {
  if (estado === "RECIBIDO") return 0;
  if (estado === "EN_DIAGNOSTICO") return 1;
  if (estado === "ESPERA_REPUESTO" || estado === "EN_REPARACION") return 2;
  if (estado === "LISTO") return 3;
  if (estado === "ENTREGADO") return 4;
  return -1; // CANCELADO u otro
}

export const ROL_LABEL: Record<string, string> = {
  ADMIN: "Administrador",
  RECEPCIONISTA: "Recepcionista",
  TECNICO: "Tecnico",
};
