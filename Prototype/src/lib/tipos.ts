import type { EstadoOrden } from "./estados";

export type Rol = "ADMIN" | "RECEPCIONISTA" | "TECNICO";

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  especialidad?: string | null;
}

export interface Cliente {
  id: number;
  nombre: string;
  documento: string;
  telefono: string;
  email?: string | null;
  _count?: { equipos: number; ordenes: number };
}

export interface Equipo {
  id: number;
  numeroSerie: string;
  tipo: string;
  marca: string;
  modelo: string;
  clienteId: number;
  cliente?: { id: number; nombre: string; documento: string };
}

export interface HistorialItem {
  id: number;
  ordenId: number;
  estadoAnterior: string | null;
  estadoNuevo: EstadoOrden;
  usuario: string;
  observacion?: string | null;
  fecha: string;
}

export interface Repuesto {
  id: number;
  descripcion: string;
  costo: number;
  estado: "SOLICITADO" | "RECIBIDO" | "INSTALADO";
}

export interface OrdenLista {
  id: number;
  codigo: string;
  descripcion: string;
  estado: EstadoOrden;
  fechaIngreso: string;
  fechaEntrega?: string | null;
  cliente: { id: number; nombre: string; documento: string };
  equipo: { id: number; numeroSerie: string; tipo: string; marca: string; modelo: string };
  tecnico?: { id: number; nombre: string; especialidad?: string | null } | null;
}

export interface OrdenDetalle extends OrdenLista {
  historial: HistorialItem[];
  repuestos: Repuesto[];
}

export interface Reportes {
  total: number;
  porEstado: { estado: EstadoOrden; cantidad: number }[];
  enProceso: number;
  completadas: number;
  tiempoPromedioHoras: number | null;
  porTecnico: {
    id: number;
    nombre: string;
    especialidad?: string | null;
    activas: number;
    completadas: number;
  }[];
}
