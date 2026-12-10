import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { esEstadoOrden, puedeTransicionar, transicionesPermitidas, ESTADO_LABEL } from "@/lib/estados";

const INCLUDE_ORDEN = {
  cliente: { select: { id: true, nombre: true, documento: true } },
  equipo: { select: { id: true, numeroSerie: true, tipo: true, marca: true, modelo: true } },
  tecnico: { select: { id: true, nombre: true, especialidad: true } },
};

const INCLUDE_DETALLE = {
  ...INCLUDE_ORDEN,
  historial: { orderBy: { fecha: "asc" as const } },
  repuestos: { orderBy: { id: "asc" as const } },
};

/** GET /api/ordenes/[id] — detalle con historial y repuestos. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ordenId = Number(id);
  if (!Number.isInteger(ordenId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  const orden = await db.orden.findUnique({ where: { id: ordenId }, include: INCLUDE_DETALLE });
  if (!orden) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }
  return NextResponse.json(orden);
}

/**
 * PATCH /api/ordenes/[id] — actualizar estado (validando la máquina de estados, RF-05/RF-06)
 * o asignar técnico (RF-04).
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ordenId = Number(id);
  if (!Number.isInteger(ordenId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  try {
    const body = (await req.json()) as {
      estado?: string;
      tecnicoId?: number | null;
      observacion?: string;
      usuario?: string;
    };
    const orden = await db.orden.findUnique({ where: { id: ordenId } });
    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    const data: {
      estado?: string;
      tecnicoId?: number | null;
      fechaEntrega?: Date | null;
    } = {};

    // ---- Cambio de estado con validación de transición ----
    if (body.estado && body.estado !== orden.estado) {
      if (!esEstadoOrden(body.estado)) {
        return NextResponse.json({ error: "Estado no reconocido" }, { status: 400 });
      }
      if (!puedeTransicionar(orden.estado, body.estado)) {
        const validos = transicionesPermitidas(orden.estado).map((e) => ESTADO_LABEL[e]);
        return NextResponse.json(
          {
            error: `Transición inválida: de "${ESTADO_LABEL[orden.estado]}" a "${
              ESTADO_LABEL[body.estado]
            }". Transiciones permitidas: ${validos.join(", ") || "ninguna (estado final)"}`,
          },
          { status: 422 }
        );
      }
      data.estado = body.estado;
      if (body.estado === "ENTREGADO") {
        data.fechaEntrega = new Date();
      }
    }

    // ---- Asignación de técnico ----
    if (body.tecnicoId !== undefined) {
      if (body.tecnicoId === null) {
        data.tecnicoId = null;
      } else {
        const tecnico = await db.usuario.findUnique({ where: { id: body.tecnicoId } });
        if (!tecnico || tecnico.rol !== "TECNICO") {
          return NextResponse.json({ error: "El técnico indicado no existe" }, { status: 400 });
        }
        data.tecnicoId = body.tecnicoId;
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No hay cambios que aplicar" }, { status: 400 });
    }

    const actualizada = await db.orden.update({ where: { id: ordenId }, data });

    // ---- Auditoría en el historial (RF-06) ----
    const usuario = body.usuario?.trim() || "Sistema";
    const observacion = body.observacion?.trim() || null;
    if (data.estado && data.estado !== orden.estado) {
      await db.historialEstado.create({
        data: {
          ordenId,
          estadoAnterior: orden.estado,
          estadoNuevo: data.estado,
          usuario,
          observacion,
        },
      });
    } else if (body.tecnicoId !== undefined) {
      const tecnico =
        data.tecnicoId === null
          ? null
          : await db.usuario.findUnique({ where: { id: data.tecnicoId } });
      await db.historialEstado.create({
        data: {
          ordenId,
          estadoAnterior: null,
          estadoNuevo: orden.estado,
          usuario,
          observacion: tecnico
            ? `Asignación de técnico: ${tecnico.nombre}`
            : "Técnico desasignado",
        },
      });
    }

    const detalle = await db.orden.findUnique({ where: { id: ordenId }, include: INCLUDE_DETALLE });
    return NextResponse.json(detalle);
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar la orden" }, { status: 400 });
  }
}

/** DELETE /api/ordenes/[id] — eliminar orden y su historial. */
export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ordenId = Number(id);
  if (!Number.isInteger(ordenId)) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }
  await db.orden.delete({ where: { id: ordenId } });
  return NextResponse.json({ ok: true });
}
