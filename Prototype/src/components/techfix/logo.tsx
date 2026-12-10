"use client";

import { Wrench } from "lucide-react";

/**
 * Logo de TechFix Workshop: engranaje azul con llave blanca (según mockup).
 * Construido con CSS para no depender de imágenes externas.
 */
export function TechFixLogo({
  tamano = 96,
  className = "",
}: {
  tamano?: number;
  className?: string;
}) {
  const dientes = 8;
  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 ${className}`}
      style={{ width: tamano, height: tamano }}
    >
      {Array.from({ length: dientes }).map((_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 rounded-[3px] bg-blue-600"
          style={{
            width: tamano * 0.17,
            height: tamano * 0.26,
            transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-${tamano * 0.4}px)`,
          }}
        />
      ))}
      <div
        className="absolute flex items-center justify-center rounded-full bg-blue-600"
        style={{ inset: tamano * 0.14 }}
      >
        <Wrench
          className="text-white"
          style={{ width: tamano * 0.4, height: tamano * 0.4 }}
          strokeWidth={2.6}
        />
      </div>
    </div>
  );
}

/** Marca completa (ícono + wordmark). Tema claro para fondo blanco, oscuro para sidebar. */
export function TechFixMarca({
  tamanoIcono = 44,
  tema = "claro",
}: {
  tamanoIcono?: number;
  tema?: "claro" | "oscuro";
}) {
  const titulo = tema === "oscuro" ? "text-white" : "text-slate-900";
  const sub = tema === "oscuro" ? "text-blue-300" : "text-blue-500";
  return (
    <div className="flex flex-col items-center gap-2">
      <TechFixLogo tamano={tamanoIcono} />
      <div className="text-center leading-tight">
        <p className={`text-xl font-extrabold tracking-tight ${titulo}`}>TechFix</p>
        <p className={`text-base font-semibold ${sub}`}>Workshop</p>
      </div>
    </div>
  );
}
