import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ESTADOS_ORDEN, type EstadoOrden } from "@/lib/estados";

const ESTADOS_ACTIVOS: EstadoOrden[] = ["RECIBIDO", "EN_DIAGNOSTICO", "ESPERA_REPUESTO", "EN_REPARACION"];
const ESTADOS_CERRADOS: EstadoOrden[] = ["LISTO", "ENTREGADO"];

/** GET /api/reportes — indicadores de gestión (RF-11). */
export async function GET() {
  const [ordenes, tecnicos] = await Promise.all([
    db.orden.findMany({ include: { tecnico: { select: { id: true, nombre: true, especialidad: true } } } }),
    db.usuario.findMany({
      where: { rol: "TECNICO", activo: true },
      select: { id: true, nombre: true, especialidad: true },
    }),
  ]);

  // Órdenes por estado
  const porEstado = ESTADOS_ORDEN.map((estado) => ({
    estado,
    cantidad: ordenes.filter((o) => o.estado === estado).length,
  }));

  const enProceso = ordenes.filter((o) => (ESTADOS_ACTIVOS as string[]).includes(o.estado)).length;
  const completadas = ordenes.filter((o) => (ESTADOS_CERRADOS as string[]).includes(o.estado)).length;

  // Tiempo promedio de reparación (ingreso -> entrega) en horas
  const conEntrega = ordenes.filter((o) => o.fechaEntrega);
  let tiempoPromedioHoras: number | null = null;
  if (conEntrega.length > 0) {
    const totalHoras = conEntrega.reduce((acc, o) => {
      const ingreso = new Date(o.fechaIngreso).getTime();
      const entrega = new Date(o.fechaEntrega as Date).getTime();
      return acc + (entrega - ingreso) / 36e5;
    }, 0);
    tiempoPromedioHoras = Math.round((totalHoras / conEntrega.length) * 10) / 10;
  }

  // Carga de trabajo por técnico
  const porTecnico = tecnicos.map((t) => ({
    id: t.id,
    nombre: t.nombre,
    especialidad: t.especialidad,
    activas: ordenes.filter(
      (o) =>
        o.tecnicoId === t.id &&
        ESTADOS_ACTIVOS.concat(ESTADOS_CERRADOS).includes(o.estado as EstadoOrden) &&
        !(["LISTO", "ENTREGADO"] as string[]).includes(o.estado)
    ).length,
    completadas: ordenes.filter(
      (o) => o.tecnicoId === t.id && (ESTADOS_CERRADOS as string[]).includes(o.estado)
    ).length,
  }));

  return NextResponse.json({
    total: ordenes.length,
    porEstado,
    enProceso,
    completadas,
    tiempoPromedioHoras,
    porTecnico,
  });
}
