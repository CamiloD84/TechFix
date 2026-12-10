import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** PUT /api/equipos/[id] — editar equipo. */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const equipoId = Number(id);
  if (!Number.isInteger(equipoId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  try {
    const body = (await req.json()) as {
      clienteId?: number;
      numeroSerie?: string;
      tipo?: string;
      marca?: string;
      modelo?: string;
    };
    if (!body.clienteId || !body.numeroSerie || !body.tipo || !body.marca || !body.modelo) {
      return NextResponse.json({ error: "Todos los campos son obligatorios" }, { status: 400 });
    }
    const equipo = await db.equipo.update({
      where: { id: equipoId },
      data: {
        clienteId: body.clienteId,
        numeroSerie: body.numeroSerie.trim(),
        tipo: body.tipo,
        marca: body.marca.trim(),
        modelo: body.modelo.trim(),
      },
      include: { cliente: { select: { id: true, nombre: true, documento: true } } },
    });
    return NextResponse.json(equipo);
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar el equipo" }, { status: 400 });
  }
}

/** DELETE /api/equipos/[id] — eliminar equipo sin órdenes asociadas. */
export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const equipoId = Number(id);
  if (!Number.isInteger(equipoId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  const ordenes = await db.orden.count({ where: { equipoId } });
  if (ordenes > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar: el equipo tiene órdenes de servicio asociadas" },
      { status: 409 }
    );
  }
  await db.equipo.delete({ where: { id: equipoId } });
  return NextResponse.json({ ok: true });
}
