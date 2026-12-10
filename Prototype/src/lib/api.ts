/**
 * Cliente REST para consumir la API de TechFix Workshop.
 * Todas las llamadas usan rutas relativas y arrojan Error con el mensaje del servidor.
 */
import type {
  Cliente,
  Equipo,
  OrdenDetalle,
  OrdenLista,
  Reportes,
  Repuesto,
  UsuarioSesion,
} from "./tipos";

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // respuesta sin cuerpo
  }
  if (!res.ok) {
    const mensaje =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : `Error ${res.status}`;
    throw new Error(mensaje);
  }
  return data as T;
}

function cuerpo(body: unknown): RequestInit {
  return { method: "POST", body: JSON.stringify(body) };
}

export const api = {
  // ---- Autenticación ----
  login: (email: string, password: string) =>
    pedir<UsuarioSesion>("/api/auth/login", cuerpo({ email, password })),

  // ---- Consulta pública ----
  consultarOrden: (codigo: string) =>
    pedir<{ orden: OrdenDetalle }>(`/api/consulta?code=${encodeURIComponent(codigo)}`),

  // ---- Órdenes ----
  listarOrdenes: () => pedir<OrdenLista[]>("/api/ordenes"),
  crearOrden: (data: {
    clienteId: number;
    equipoId: number;
    descripcion: string;
    tecnicoId?: number | null;
    usuario?: string;
  }) => pedir<OrdenLista>("/api/ordenes", cuerpo(data)),
  detalleOrden: (id: number) => pedir<OrdenDetalle>(`/api/ordenes/${id}`),
  actualizarOrden: (
    id: number,
    data: { estado?: string; tecnicoId?: number | null; observacion?: string; usuario?: string }
  ) => pedir<OrdenDetalle>(`/api/ordenes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  eliminarOrden: (id: number) => pedir<{ ok: boolean }>(`/api/ordenes/${id}`, { method: "DELETE" }),
  agregarRepuesto: (ordenId: number, data: { descripcion: string; costo: number }) =>
    pedir<Repuesto>(`/api/ordenes/${ordenId}/repuestos`, cuerpo(data)),

  // ---- Clientes ----
  listarClientes: () => pedir<Cliente[]>("/api/clientes"),
  crearCliente: (data: { nombre: string; documento: string; telefono: string; email?: string }) =>
    pedir<Cliente>("/api/clientes", cuerpo(data)),
  actualizarCliente: (
    id: number,
    data: { nombre: string; documento: string; telefono: string; email?: string }
  ) => pedir<Cliente>(`/api/clientes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  eliminarCliente: (id: number) => pedir<{ ok: boolean }>(`/api/clientes/${id}`, { method: "DELETE" }),

  // ---- Equipos ----
  listarEquipos: () => pedir<Equipo[]>("/api/equipos"),
  crearEquipo: (data: {
    clienteId: number;
    numeroSerie: string;
    tipo: string;
    marca: string;
    modelo: string;
  }) => pedir<Equipo>("/api/equipos", cuerpo(data)),
  actualizarEquipo: (
    id: number,
    data: { clienteId: number; numeroSerie: string; tipo: string; marca: string; modelo: string }
  ) => pedir<Equipo>(`/api/equipos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  eliminarEquipo: (id: number) => pedir<{ ok: boolean }>(`/api/equipos/${id}`, { method: "DELETE" }),

  // ---- Reportes ----
  obtenerReportes: () => pedir<Reportes>("/api/reportes"),

  // ---- Usuarios ----
  listarTecnicos: () => pedir<UsuarioSesion[]>("/api/usuarios?rol=TECNICO"),
};
