import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** POST /api/ordenes/[id]/repuestos — registrar repuesto solicitado (RF-08). */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ordenId = Number(id);
  if (!Number.isInteger(ordenId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  try {
    const body = (await req.json()) as { descripcion?: string; costo?: number };
    if (!body.descripcion?.trim()) {
      return NextResponse.json({ error: "La descripción del repuesto es obligatoria" }, { status: 400 });
    }
    const orden = await db.orden.findUnique({ where: { id: ordenId } });
    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }
    const repuesto = await db.repuesto.create({
      data: {
        ordenId,
        descripcion: body.descripcion.trim(),
        costo: typeof body.costo === "number" && body.costo >= 0 ? body.costo : 0,
        estado: "SOLICITADO",
      },
    });
    return NextResponse.json(repuesto, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
