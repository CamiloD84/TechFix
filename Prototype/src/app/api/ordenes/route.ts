import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const INCLUDE_ORDEN = {
  cliente: { select: { id: true, nombre: true, documento: true } },
  equipo: { select: { id: true, numeroSerie: true, tipo: true, marca: true, modelo: true } },
  tecnico: { select: { id: true, nombre: true, especialidad: true } },
};

/** Genera el siguiente código secuencial SRV-XXX (RF-03). */
async function siguienteCodigo(): Promise<string> {
  const ordenes = await db.orden.findMany({ select: { codigo: true } });
  let max = 0;
  for (const o of ordenes) {
    const m = /^SRV-(\d+)$/.exec(o.codigo);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `SRV-${String(max + 1).padStart(3, "0")}`;
}

/** GET /api/ordenes — lista de órdenes. */
export async function GET() {
  const ordenes = await db.orden.findMany({
    orderBy: { id: "asc" },
    include: INCLUDE_ORDEN,
  });
  return NextResponse.json(ordenes);
}

/** POST /api/ordenes — crear orden con generación automática de código (RF-03, RF-04). */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      clienteId?: number;
      equipoId?: number;
      descripcion?: string;
      tecnicoId?: number | null;
      usuario?: string;
    };
    if (!body.clienteId || !body.equipoId || !body.descripcion?.trim()) {
      return NextResponse.json(
        { error: "Cliente, equipo y descripción de la falla son obligatorios" },
        { status: 400 }
      );
    }
    const cliente = await db.cliente.findUnique({ where: { id: body.clienteId } });
    if (!cliente) {
      return NextResponse.json({ error: "El cliente indicado no existe" }, { status: 404 });
    }
    const equipo = await db.equipo.findUnique({ where: { id: body.equipoId } });
    if (!equipo || equipo.clienteId !== body.clienteId) {
      return NextResponse.json(
        { error: "El equipo no pertenece al cliente seleccionado" },
        { status: 400 }
      );
    }
    if (body.tecnicoId) {
      const tecnico = await db.usuario.findUnique({ where: { id: body.tecnicoId } });
      if (!tecnico || tecnico.rol !== "TECNICO") {
        return NextResponse.json({ error: "El técnico indicado no existe" }, { status: 400 });
      }
    }

    const codigo = await siguienteCodigo();
    const usuario = body.usuario?.trim() || "Sistema";
    const orden = await db.orden.create({
      data: {
        codigo,
        descripcion: body.descripcion.trim(),
        estado: "RECIBIDO",
        clienteId: body.clienteId,
        equipoId: body.equipoId,
        tecnicoId: body.tecnicoId ?? null,
        historial: {
          create: {
            estadoAnterior: null,
            estadoNuevo: "RECIBIDO",
            usuario,
            observacion: "Orden de servicio creada.",
          },
        },
      },
      include: INCLUDE_ORDEN,
    });
    return NextResponse.json(orden, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
