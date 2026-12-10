"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api } from "@/lib/api";
import type { Reportes } from "@/lib/tipos";
import { ESTADO_BAR_CLASS, ESTADO_LABEL } from "@/lib/estados";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Formatea el tiempo promedio en horas: días si es mayor o igual a 24 h. */
function textoTiempoPromedio(horas: number | null): string {
  if (horas == null) return "—";
  if (horas >= 24) return `${(horas / 24).toFixed(1)} días`;
  return `${horas} h`;
}

/** Mini barra con etiqueta y valor (carga por técnico). */
function BarraMini({
  etiqueta,
  valor,
  max,
  clase,
}: {
  etiqueta: string;
  valor: number;
  max: number;
  clase: string;
}) {
  const porcentaje = max > 0 ? (valor / max) * 100 : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 text-xs text-slate-500">{etiqueta}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${clase}`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>
      <span className="w-8 text-right text-xs font-semibold text-slate-900">{valor}</span>
    </div>
  );
}

interface TarjetaIndicador {
  etiqueta: string;
  valor: string;
  icono: LucideIcon;
  circulo: string;
  compacto?: boolean;
}

export default function ReportesView() {
  const [datos, setDatos] = useState<Reportes | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const reportes = await api.obtenerReportes();
      setDatos(reportes);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const tarjetas: TarjetaIndicador[] = datos
    ? [
        {
          etiqueta: "Total Órdenes",
          valor: String(datos.total),
          icono: ClipboardList,
          circulo: "bg-blue-100 text-blue-600",
        },
        {
          etiqueta: "En Proceso",
          valor: String(datos.enProceso),
          icono: Activity,
          circulo: "bg-amber-100 text-amber-600",
        },
        {
          etiqueta: "Completadas",
          valor: String(datos.completadas),
          icono: CheckCircle2,
          circulo: "bg-emerald-100 text-emerald-600",
        },
        {
          etiqueta: "Tiempo Promedio",
          valor: textoTiempoPromedio(datos.tiempoPromedioHoras),
          icono: Clock,
          circulo: "bg-violet-100 text-violet-600",
          compacto: true,
        },
      ]
    : [];

  const maxEstado = datos ? Math.max(1, ...datos.porEstado.map((p) => p.cantidad)) : 1;
  const maxActivas = datos ? Math.max(1, ...datos.porTecnico.map((t) => t.activas)) : 1;
  const maxCompletadas = datos ? Math.max(1, ...datos.porTecnico.map((t) => t.completadas)) : 1;

  return (
    <section aria-label="Reportes de gestión">
      {/* Encabezado de la sección */}
      <div className="mb-6 flex items-center gap-3">
        <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
          <BarChart3 className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="text-xl font-bold text-slate-900 md:text-2xl">Reportes de Gestión</h2>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Error al cargar los reportes</AlertTitle>
          <AlertDescription>
            <span>{error}</span>
            <Button
              variant="outline"
              size="sm"
              className="mt-1 w-fit"
              onClick={() => void cargar()}
            >
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {cargando ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
          <span className="sr-only">Cargando reportes...</span>
        </div>
      ) : datos ? (
        <div className="flex flex-col gap-6">
          {/* Indicadores principales */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {tarjetas.map((t) => {
              const Icono = t.icono;
              return (
                <Card key={t.etiqueta} className="flex-row items-center gap-3 p-4">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${t.circulo}`}
                  >
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`font-bold text-slate-900 ${t.compacto ? "text-2xl" : "text-3xl"}`}
                    >
                      {t.valor}
                    </p>
                    <p className="text-xs text-slate-500">{t.etiqueta}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Órdenes por estado */}
          <Card className="p-6">
            <h3 className="mb-4 text-base font-semibold text-slate-900">Órdenes por Estado</h3>
            {datos.porEstado.length === 0 ? (
              <p className="text-sm text-slate-500">Sin datos de estados.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {datos.porEstado.map((p) => (
                  <div key={p.estado} className="flex items-center gap-3">
                    <span className="w-32 shrink-0 text-xs text-slate-700 sm:w-44 sm:text-sm">
                      {ESTADO_LABEL[p.estado]}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${ESTADO_BAR_CLASS[p.estado]}`}
                        style={{ width: `${(p.cantidad / maxEstado) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-sm font-semibold text-slate-900">
                      {p.cantidad}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Carga por técnico */}
          <Card className="p-6">
            <h3 className="mb-4 text-base font-semibold text-slate-900">Carga por Técnico</h3>
            {datos.porTecnico.length === 0 ? (
              <p className="text-sm text-slate-500">No hay técnicos activos con órdenes asignadas.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {datos.porTecnico.map((t) => (
                  <div key={t.id} className="flex flex-col gap-2 rounded-lg border p-3">
                    <p className="text-sm font-medium text-slate-900">
                      {t.nombre}
                      {t.especialidad ? (
                        <span className="font-normal text-slate-500"> ({t.especialidad})</span>
                      ) : null}
                    </p>
                    <BarraMini etiqueta="Activas" valor={t.activas} max={maxActivas} clase="bg-blue-500" />
                    <BarraMini
                      etiqueta="Completadas"
                      valor={t.completadas}
                      max={maxCompletadas}
                      clase="bg-emerald-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}
    </section>
  );
}
