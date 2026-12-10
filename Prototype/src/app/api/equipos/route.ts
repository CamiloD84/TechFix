import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** GET /api/equipos — lista de equipos con su cliente (RF-02). */
export async function GET() {
  const equipos = await db.equipo.findMany({
    orderBy: { id: "asc" },
    include: { cliente: { select: { id: true, nombre: true, documento: true } } },
  });
  return NextResponse.json(equipos);
}

/** POST /api/equipos — registrar equipo con número de serie único. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      clienteId?: number;
      numeroSerie?: string;
      tipo?: string;
      marca?: string;
      modelo?: string;
    };
    const numeroSerie = body.numeroSerie?.trim();
    if (!body.clienteId || !numeroSerie || !body.tipo || !body.marca || !body.modelo) {
      return NextResponse.json(
        { error: "Cliente, número de serie, tipo, marca y modelo son obligatorios" },
        { status: 400 }
      );
    }
    const cliente = await db.cliente.findUnique({ where: { id: body.clienteId } });
    if (!cliente) {
      return NextResponse.json({ error: "El cliente indicado no existe" }, { status: 404 });
    }
    const existe = await db.equipo.findUnique({ where: { numeroSerie } });
    if (existe) {
      return NextResponse.json(
        { error: `Ya existe un equipo con el número de serie ${numeroSerie}` },
        { status: 409 }
      );
    }
    const equipo = await db.equipo.create({
      data: {
        clienteId: body.clienteId,
        numeroSerie,
        tipo: body.tipo,
        marca: body.marca.trim(),
        modelo: body.modelo.trim(),
      },
      include: { cliente: { select: { id: true, nombre: true, documento: true } } },
    });
    return NextResponse.json(equipo, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
