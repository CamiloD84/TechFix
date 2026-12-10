"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Cog,
  Laptop,
  Loader2,
  ScanBarcode,
  Search,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { OrdenDetalle } from "@/lib/tipos";
import { useAppStore } from "@/store/app";
import { TechFixLogo } from "@/components/techfix/logo";
import ConsultaResultado from "@/components/techfix/consulta-resultado";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Códigos de ejemplo para agilizar la demostración pública. */
const CODIGOS_EJEMPLO = ["SRV-001", "SRV-002", "SRV-003", "SRV-006"] as const;

/**
 * Portal público: buscador de órdenes por código de seguimiento.
 * Fondo blanco con ondas decorativas azul claro según el mockup.
 */
export default function PortalHome() {
  const irALogin = useAppStore((s) => s.irALogin);

  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function ejecutarConsulta(valor: string) {
    const codigoLimpio = valor.trim().toUpperCase();
    if (!codigoLimpio) {
      setOrden(null);
      setError("Debe ingresar un código de seguimiento");
      toast.error("Debe ingresar un código de seguimiento");
      return;
    }
    setCargando(true);
    setError(null);
    try {
      const { orden: encontrada } = await api.consultarOrden(codigoLimpio);
      setOrden(encontrada);
    } catch (e) {
      setOrden(null);
      const mensaje = e instanceof Error ? e.message : "Error inesperado al consultar la orden";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  }

  function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void ejecutarConsulta(codigo);
  }

  function usarEjemplo(codigoEjemplo: string) {
    setCodigo(codigoEjemplo);
    void ejecutarConsulta(codigoEjemplo);
  }

  return (
    <main className="relative flex flex-1 flex-col overflow-hidden bg-white">
      {/* Decoración: ondas suaves azul claro (esquina superior izquierda e inferior derecha) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 760 520"
        fill="none"
        className="pointer-events-none absolute -left-32 -top-36 hidden w-[720px] md:block"
      >
        <path
          className="text-blue-100"
          fill="currentColor"
          fillOpacity="0.9"
          d="M0 440 C 160 330, 340 480, 530 310 C 620 235, 700 210, 760 200 L 760 0 L 0 0 Z"
        />
        <path
          className="text-blue-200"
          stroke="currentColor"
          strokeOpacity="0.75"
          strokeWidth="46"
          strokeLinecap="round"
          d="M-40 505 C 170 395, 360 535, 560 355 C 650 280, 730 255, 800 240"
        />
        <path
          className="text-blue-100"
          fill="currentColor"
          fillOpacity="0.5"
          d="M0 340 C 150 250, 320 370, 500 240 C 590 175, 670 150, 760 130 L 760 0 L 0 0 Z"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 760 520"
        fill="none"
        className="pointer-events-none absolute -bottom-36 -right-32 hidden w-[720px] rotate-180 md:block"
      >
        <path
          className="text-blue-100"
          fill="currentColor"
          fillOpacity="0.9"
          d="M0 440 C 160 330, 340 480, 530 310 C 620 235, 700 210, 760 200 L 760 0 L 0 0 Z"
        />
        <path
          className="text-blue-200"
          stroke="currentColor"
          strokeOpacity="0.75"
          strokeWidth="46"
          strokeLinecap="round"
          d="M-40 505 C 170 395, 360 535, 560 355 C 650 280, 730 255, 800 240"
        />
        <path
          className="text-blue-100"
          fill="currentColor"
          fillOpacity="0.5"
          d="M0 340 C 150 250, 320 370, 500 240 C 590 175, 670 150, 760 130 L 760 0 L 0 0 Z"
        />
      </svg>

      {/* Íconos gigantes tenues de taller (no capturan clicks) */}
      <Wrench
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute left-[5%] top-[32%] hidden size-64 -rotate-[30deg] text-blue-100/60 md:block"
      />
      <Laptop
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute right-[7%] top-[16%] hidden size-56 rotate-12 text-blue-100/60 md:block"
      />
      <Cog
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute bottom-[12%] right-[18%] hidden size-44 text-blue-100/60 md:block"
      />

      {/* Acceso al panel administrativo */}
      <Button
        type="button"
        variant="outline"
        onClick={irALogin}
        className="absolute right-5 top-5 z-20 h-11 gap-2 rounded-xl border-slate-200 bg-slate-100 px-4 text-slate-700 hover:bg-slate-200"
      >
        <User aria-hidden="true" className="size-4" />
        Iniciar Sesión
      </Button>

      {/* Contenido principal */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-16 sm:py-20">
        <div className="flex w-full max-w-2xl flex-col items-center text-center">
          <TechFixLogo tamano={96} />
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            TechFix <span className="text-blue-500">Workshop</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-slate-500 sm:text-base">
            Sistema de Gestión de Mantenimiento para Talleres de Servicio
          </p>

          <form
            role="search"
            onSubmit={alEnviar}
            className="mt-8 flex w-full flex-col gap-3 sm:flex-row"
            aria-label="Consultar estado de una orden"
          >
            <div className="relative flex-1">
              <ScanBarcode
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400"
              />
              <Label htmlFor="codigo-seguimiento" className="sr-only">
                Código de seguimiento
              </Label>
              <Input
                id="codigo-seguimiento"
                aria-label="Código de seguimiento"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ingrese su código de seguimiento"
                autoComplete="off"
                spellCheck={false}
                disabled={cargando}
                className="h-12 rounded-xl bg-white pl-10 text-base"
              />
            </div>
            <Button
              type="submit"
              disabled={cargando}
              className="h-12 shrink-0 gap-2 rounded-xl bg-blue-600 px-6 text-white hover:bg-blue-700"
            >
              {cargando ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Search aria-hidden="true" className="size-4" />
              )}
              Consultar
            </Button>
          </form>

          {/* Códigos de ejemplo */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500">
            <span>Prueba con:</span>
            {CODIGOS_EJEMPLO.map((ejemplo) => (
              <Button
                key={ejemplo}
                type="button"
                variant="outline"
                disabled={cargando}
                onClick={() => usarEjemplo(ejemplo)}
                className="h-8 rounded-full border-blue-200 bg-white px-3 font-mono text-xs text-blue-700 hover:bg-blue-50"
              >
                {ejemplo}
              </Button>
            ))}
          </div>

          {error ? (
            <Alert variant="destructive" className="mt-6 w-full">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {orden ? <ConsultaResultado orden={orden} /> : null}
        </div>
      </div>
    </main>
  );
}
