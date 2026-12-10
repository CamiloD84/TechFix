"use client";

import type { ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  ESTADO_LABEL,
  PASOS_SEGUIMIENTO,
  indicePaso,
  type EstadoOrden,
} from "@/lib/estados";
import type { OrdenDetalle } from "@/lib/tipos";
import { EstadoBadge } from "@/components/techfix/estado-badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/** Etiquetas abreviadas para el stepper público (evitan corte en pantallas pequeñas). */
const ETIQUETAS_PASO: Partial<Record<EstadoOrden, string>> = {
  RECIBIDO: "Recibido",
  EN_DIAGNOSTICO: "Diagnóstico",
  EN_REPARACION: "Reparación",
  LISTO: "Completado",
  ENTREGADO: "Entregado",
};

function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return new Intl.DateTimeFormat("es-CU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(fecha);
}

function CampoInfo({
  etiqueta,
  hijos,
  mono = false,
  completo = false,
}: {
  etiqueta: string;
  hijos: ReactNode;
  mono?: boolean;
  completo?: boolean;
}) {
  return (
    <div className={completo ? "col-span-full" : undefined}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {etiqueta}
      </p>
      <p
        className={`mt-0.5 text-sm font-medium text-slate-800 ${mono ? "font-mono" : ""}`}
      >
        {hijos}
      </p>
    </div>
  );
}

/**
 * Tarjeta de resultado de la consulta pública: progreso, datos de la orden e historial.
 */
export default function ConsultaResultado({ orden }: { orden: OrdenDetalle }) {
  const indice = indicePaso(orden.estado);
  const cancelada = orden.estado === "CANCELADO";

  return (
    <Card className="mt-10 w-full gap-5 rounded-2xl border-slate-200 p-6 text-left shadow-lg">
      {/* Cabecera: código + estado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Orden{" "}
          <span className="font-mono font-semibold text-slate-900">{orden.codigo}</span>
        </p>
        <EstadoBadge estado={orden.estado} />
      </div>

      {cancelada ? (
        /* Banner de orden cancelada (sin stepper) */
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
        >
          <XCircle aria-hidden="true" className="size-4 shrink-0" />
          Esta orden fue cancelada.
        </div>
      ) : (
        /* Stepper horizontal de 5 pasos */
        <div className="overflow-x-auto scroll-fino pb-1">
          <div
            role="group"
            aria-label="Progreso de la reparación"
            className="flex min-w-[520px] items-start"
          >
            {PASOS_SEGUIMIENTO.map((paso, i) => {
              const completado = i < indice;
              const actual = i === indice;
              const etiqueta = ETIQUETAS_PASO[paso] ?? ESTADO_LABEL[paso];
              return (
                <div key={paso} className="flex min-w-0 flex-1 flex-col items-center">
                  <div className="flex w-full items-center">
                    <span
                      aria-hidden="true"
                      className={`h-1 flex-1 rounded-full ${
                        i === 0
                          ? "invisible"
                          : i <= indice
                            ? "bg-blue-600"
                            : "bg-slate-200"
                      }`}
                    />
                    <span
                      aria-current={actual ? "step" : undefined}
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                        completado || actual
                          ? `bg-blue-600 text-white ${actual ? "ring-4 ring-blue-100" : ""}`
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1 flex-1 rounded-full ${
                        i === PASOS_SEGUIMIENTO.length - 1
                          ? "invisible"
                          : i < indice
                            ? "bg-blue-600"
                            : "bg-slate-200"
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 whitespace-nowrap text-center text-[11px] font-medium ${
                      completado || actual ? "text-slate-800" : "text-slate-500"
                    }`}
                  >
                    {etiqueta}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Separator className="bg-slate-100" />

      {/* Datos de la orden */}
      <div className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <CampoInfo etiqueta="Cliente" hijos={orden.cliente.nombre} />
        <CampoInfo
          etiqueta="Equipo"
          hijos={`${orden.equipo.tipo} — ${orden.equipo.marca} ${orden.equipo.modelo}`}
        />
        <CampoInfo etiqueta="Nº de Serie" hijos={orden.equipo.numeroSerie} mono />
        <CampoInfo
          etiqueta="Técnico"
          hijos={orden.tecnico?.nombre ?? "Sin asignar"}
        />
        <CampoInfo etiqueta="Fecha de ingreso" hijos={formatearFecha(orden.fechaIngreso)} />
        <CampoInfo
          etiqueta="Descripción de la falla"
          hijos={<span className="font-normal text-slate-600">{orden.descripcion}</span>}
          completo
        />
      </div>

      {/* Nota de entrega finalizada */}
      {orden.estado === "ENTREGADO" && orden.fechaEntrega ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700"
        >
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          Su equipo fue entregado el {formatearFecha(orden.fechaEntrega)}.
        </div>
      ) : null}

      {/* Historial de estados */}
      <section aria-label="Historial de estados">
        <h2 className="text-sm font-semibold text-slate-700">Historial de estados</h2>
        <div className="mt-3 max-h-56 overflow-y-auto scroll-fino pr-1">
          <ul className="ml-1 space-y-3 border-l-2 border-blue-100 pl-4">
            {orden.historial.map((h) => (
              <li key={h.id} className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <EstadoBadge estado={h.estadoNuevo} className="px-2 py-0.5 text-[11px]" />
                  <span className="text-xs text-slate-500">
                    {formatearFecha(h.fecha)} · {h.usuario}
                  </span>
                </div>
                {h.observacion ? (
                  <p className="text-xs italic text-slate-600">{h.observacion}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Card>
  );
}
