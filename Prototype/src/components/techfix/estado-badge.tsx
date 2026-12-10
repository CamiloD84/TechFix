import { ESTADO_BADGE_CLASS, ESTADO_LABEL, type EstadoOrden } from "@/lib/estados";

/** Píldora de estado de la orden (colores según mockup). */
export function EstadoBadge({ estado, className = "" }: { estado: string; className?: string }) {
  const e = estado as EstadoOrden;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        ESTADO_BADGE_CLASS[e] ?? "bg-slate-100 text-slate-600 border border-slate-200"
      } ${className}`}
    >
      {ESTADO_LABEL[e] ?? estado}
    </span>
  );
}
