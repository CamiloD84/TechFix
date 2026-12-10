"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { OrdenDetalle, Repuesto, UsuarioSesion } from "@/lib/tipos";
import {
  ESTADO_LABEL,
  esEstadoFinal,
  esEstadoOrden,
  transicionesPermitidas,
} from "@/lib/estados";
import { useAppStore } from "@/store/app";
import { EstadoBadge } from "@/components/techfix/estado-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OrdenDetalleDialogProps {
  ordenId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActualizada?: () => void;
}

const formatoFecha = new Intl.DateTimeFormat("es-CU", {
  dateStyle: "medium",
  timeStyle: "short",
});

const REPUESTO_CLASE: Record<Repuesto["estado"], string> = {
  SOLICITADO: "bg-amber-100 text-amber-700",
  RECIBIDO: "bg-blue-100 text-blue-700",
  INSTALADO: "bg-emerald-100 text-emerald-700",
};

const REPUESTO_ETIQUETA: Record<Repuesto["estado"], string> = {
  SOLICITADO: "Solicitado",
  RECIBIDO: "Recibido",
  INSTALADO: "Instalado",
};

export default function OrdenDetalleDialog({
  ordenId,
  open,
  onOpenChange,
  onActualizada,
}: OrdenDetalleDialogProps) {
  const usuario = useAppStore((s) => s.usuario);
  const rol = usuario?.rol;

  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [cargando, setCargando] = useState(false);

  const [tecnicos, setTecnicos] = useState<UsuarioSesion[]>([]);
  const [tecnicoSel, setTecnicoSel] = useState("sin");
  const [guardandoTecnico, setGuardandoTecnico] = useState(false);

  const [nuevoEstado, setNuevoEstado] = useState("");
  const [observacion, setObservacion] = useState("");
  const [guardandoEstado, setGuardandoEstado] = useState(false);

  const [repuestoDesc, setRepuestoDesc] = useState("");
  const [repuestoCosto, setRepuestoCosto] = useState("");
  const [guardandoRepuesto, setGuardandoRepuesto] = useState(false);

  // Cargar el detalle al abrir el diálogo.
  useEffect(() => {
    if (!open || ordenId == null) {
      setOrden(null);
      return;
    }
    let activo = true;
    setCargando(true);
    setOrden(null);
    setNuevoEstado("");
    setObservacion("");
    setRepuestoDesc("");
    setRepuestoCosto("");
    void (async () => {
      try {
        const datos = await api.detalleOrden(ordenId);
        if (!activo) return;
        setOrden(datos);
        setTecnicoSel(datos.tecnico?.id != null ? String(datos.tecnico.id) : "sin");
      } catch (e) {
        toast.error((e as Error).message);
        if (activo) onOpenChange(false);
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, [open, ordenId, onOpenChange]);

  // Cargar técnicos para la asignación (solo ADMIN / RECEPCIONISTA).
  useEffect(() => {
    if (!open || (rol !== "ADMIN" && rol !== "RECEPCIONISTA")) return;
    let activo = true;
    void api
      .listarTecnicos()
      .then((ts) => {
        if (activo) setTecnicos(ts);
      })
      .catch(() => {
        // Los técnicos son opcionales en el detalle; se ignora el error.
      });
    return () => {
      activo = false;
    };
  }, [open, rol]);

  const asignarTecnico = async (valor: string) => {
    if (!orden) return;
    setTecnicoSel(valor);
    setGuardandoTecnico(true);
    try {
      const resp = await api.actualizarOrden(orden.id, {
        tecnicoId: valor === "sin" ? null : Number(valor),
        usuario: usuario?.nombre,
      });
      setOrden(resp);
      setTecnicoSel(resp.tecnico?.id != null ? String(resp.tecnico.id) : "sin");
      toast.success("Técnico asignado");
      onActualizada?.();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setGuardandoTecnico(false);
    }
  };

  const cambiarEstado = async () => {
    if (!orden || !nuevoEstado) return;
    setGuardandoEstado(true);
    try {
      const resp = await api.actualizarOrden(orden.id, {
        estado: nuevoEstado,
        observacion: observacion.trim() ? observacion.trim() : undefined,
        usuario: usuario?.nombre,
      });
      setOrden(resp);
      setNuevoEstado("");
      setObservacion("");
      toast.success("Estado actualizado correctamente");
      onActualizada?.();
    } catch (e) {
      // El servidor responde con mensajes claros cuando la transición es inválida.
      toast.error((e as Error).message);
    } finally {
      setGuardandoEstado(false);
    }
  };

  const agregarRepuesto = async () => {
    if (!orden || !repuestoDesc.trim()) return;
    setGuardandoRepuesto(true);
    try {
      await api.agregarRepuesto(orden.id, {
        descripcion: repuestoDesc.trim(),
        costo: Number(repuestoCosto) || 0,
      });
      const actualizada = await api.detalleOrden(orden.id);
      setOrden(actualizada);
      setRepuestoDesc("");
      setRepuestoCosto("");
      toast.success("Repuesto registrado");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setGuardandoRepuesto(false);
    }
  };

  const transiciones = orden ? transicionesPermitidas(orden.estado) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="scroll-fino max-h-[85vh] max-w-2xl overflow-y-auto"
      >
        <DialogTitle className="sr-only">Detalle de la orden de servicio</DialogTitle>
        {cargando || !orden ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
            <span className="sr-only">Cargando detalle de la orden...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Cabecera */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-mono text-lg font-bold text-slate-900">Orden {orden.codigo}</h2>
              <EstadoBadge estado={orden.estado} />
            </div>

            {/* Información general */}
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Cliente</p>
                <p className="font-medium text-slate-900">
                  {orden.cliente.nombre} — {orden.cliente.documento}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Equipo</p>
                <p className="font-medium text-slate-900">
                  {orden.equipo.tipo} — {orden.equipo.marca} {orden.equipo.modelo}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Nº de Serie</p>
                <p className="font-mono text-slate-900">{orden.equipo.numeroSerie}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Fecha de ingreso</p>
                <p className="text-slate-900">{formatoFecha.format(new Date(orden.fechaIngreso))}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">Descripción</p>
                <p className="text-slate-600">{orden.descripcion}</p>
              </div>
            </div>

            {/* Asignación de técnico */}
            {(rol === "ADMIN" || rol === "RECEPCIONISTA") && (
              <section aria-label="Asignación de técnico" className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-slate-900">Asignación de técnico</h3>
                <Select
                  value={tecnicoSel}
                  onValueChange={(v) => void asignarTecnico(v)}
                  disabled={guardandoTecnico}
                >
                  <SelectTrigger className="w-full" aria-label="Técnico asignado">
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sin">Sin asignar</SelectItem>
                    {tecnicos.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.nombre}
                        {t.especialidad ? ` (${t.especialidad})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </section>
            )}

            {/* Cambiar estado */}
            {!esEstadoFinal(orden.estado) ? (
              <section aria-label="Cambiar estado" className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-slate-900">Cambiar estado</h3>
                <p className="text-xs text-slate-500">
                  Transiciones permitidas:{" "}
                  {transiciones.map((e) => ESTADO_LABEL[e]).join(" → ") || "Ninguna"}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Select value={nuevoEstado} onValueChange={setNuevoEstado}>
                    <SelectTrigger className="w-full" aria-label="Nuevo estado">
                      <SelectValue placeholder="Seleccione el nuevo estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {transiciones.map((e) => (
                        <SelectItem key={e} value={e}>
                          {ESTADO_LABEL[e]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                    placeholder="Observación del cambio (opcional)"
                    aria-label="Observación del cambio"
                  />
                </div>
                <Button
                  onClick={() => void cambiarEstado()}
                  disabled={!nuevoEstado || guardandoEstado}
                  className="w-fit bg-blue-600 text-white hover:bg-blue-700"
                >
                  {guardandoEstado && <Loader2 className="animate-spin" aria-hidden="true" />}
                  Actualizar Estado
                </Button>
              </section>
            ) : (
              <p className="rounded-lg border bg-slate-50 p-3 text-xs text-slate-500">
                Estado final: no admite más transiciones en la máquina de estados.
              </p>
            )}

            {/* Historial + Repuestos */}
            <div className="flex flex-col gap-6 md:flex-row">
              <section aria-label="Historial de estados" className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="text-sm font-semibold text-slate-900">Historial de estados</h3>
                <div className="scroll-fino max-h-56 space-y-3 overflow-y-auto border-l-2 border-blue-100 pl-4">
                  {orden.historial.length === 0 ? (
                    <p className="text-xs text-slate-500">Sin movimientos de estado registrados.</p>
                  ) : (
                    orden.historial.map((h) => (
                      <div key={h.id} className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <EstadoBadge estado={h.estadoNuevo} className="px-2 py-0.5 text-[11px]" />
                          <span className="text-xs text-slate-500">
                            {formatoFecha.format(new Date(h.fecha))} · por {h.usuario}
                            {h.estadoAnterior
                              ? ` · antes: ${
                                  esEstadoOrden(h.estadoAnterior)
                                    ? ESTADO_LABEL[h.estadoAnterior]
                                    : h.estadoAnterior
                                }`
                              : ""}
                          </span>
                        </div>
                        {h.observacion && (
                          <p className="text-xs italic text-slate-600">“{h.observacion}”</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section aria-label="Repuestos" className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="text-sm font-semibold text-slate-900">Repuestos</h3>
                {orden.repuestos.length === 0 ? (
                  <p className="text-xs text-slate-500">Sin repuestos registrados.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {orden.repuestos.map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="flex min-w-0 flex-wrap items-center gap-2">
                          <span className="truncate text-slate-700">{r.descripcion}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${REPUESTO_CLASE[r.estado]}`}
                          >
                            {REPUESTO_ETIQUETA[r.estado]}
                          </span>
                        </span>
                        <span className="font-mono text-slate-900">${r.costo.toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {!esEstadoFinal(orden.estado) && (
                  <form
                    className="flex flex-col gap-2 sm:flex-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void agregarRepuesto();
                    }}
                  >
                    <Input
                      value={repuestoDesc}
                      onChange={(e) => setRepuestoDesc(e.target.value)}
                      placeholder="Descripción del repuesto"
                      aria-label="Descripción del repuesto"
                      className="min-w-0 flex-1"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={repuestoCosto}
                      onChange={(e) => setRepuestoCosto(e.target.value)}
                      placeholder="Costo"
                      aria-label="Costo del repuesto"
                      className="w-full sm:w-28"
                    />
                    <Button
                      type="submit"
                      className="shrink-0 gap-1 bg-blue-600 text-white hover:bg-blue-700"
                      disabled={!repuestoDesc.trim() || guardandoRepuesto}
                    >
                      {guardandoRepuesto ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Plus aria-hidden="true" />
                      )}
                      Agregar
                    </Button>
                  </form>
                )}
              </section>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
