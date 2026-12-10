import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** PUT /api/clientes/[id] — editar cliente. */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const clienteId = Number(id);
  if (!Number.isInteger(clienteId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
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
    const duplicado = await db.cliente.findUnique({ where: { documento } });
    if (duplicado && duplicado.id !== clienteId) {
      return NextResponse.json(
        { error: `Ya existe un cliente con el documento ${documento}` },
        { status: 409 }
      );
    }
    const cliente = await db.cliente.update({
      where: { id: clienteId },
      data: { nombre, documento, telefono, email: body.email?.trim() || null },
      include: { _count: { select: { equipos: true, ordenes: true } } },
    });
    return NextResponse.json(cliente);
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar el cliente" }, { status: 400 });
  }
}

/** DELETE /api/clientes/[id] — eliminar cliente sin órdenes asociadas. */
export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const clienteId = Number(id);
  if (!Number.isInteger(clienteId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  const ordenes = await db.orden.count({ where: { clienteId } });
  if (ordenes > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar: el cliente tiene órdenes de servicio asociadas" },
      { status: 409 }
    );
  }
  await db.cliente.delete({ where: { id: clienteId } });
  return NextResponse.json({ ok: true });
}
