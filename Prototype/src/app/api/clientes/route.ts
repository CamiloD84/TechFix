import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** GET /api/clientes — lista de clientes (RF-01). */
export async function GET() {
  const clientes = await db.cliente.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { equipos: true, ordenes: true } } },
  });
  return NextResponse.json(clientes);
}

/** POST /api/clientes — registrar cliente con documento único. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      nombre?: string;
      documento?: string;
      telefono?: string;
      email?: string;
    };
    const nombre = body.nombre?.trim();
    const documento = body.documento?.trim();
    const telefono = body.telefono?.trim();
    if (!nombre || !documento || !telefono) {
      return NextResponse.json(
        { error: "Nombre, documento y teléfono son obligatorios" },
        { status: 400 }
      );
    }
    const existe = await db.cliente.findUnique({ where: { documento } });
    if (existe) {
      return NextResponse.json(
        { error: `Ya existe un cliente con el documento ${documento}` },
        { status: 409 }
      );
    }
    const cliente = await db.cliente.create({
      data: { nombre, documento, telefono, email: body.email?.trim() || null },
      include: { _count: { select: { equipos: true, ordenes: true } } },
    });
    return NextResponse.json(cliente, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
