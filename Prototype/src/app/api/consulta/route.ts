import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** GET /api/consulta?code=SRV-001 — consulta pública sin autenticación (RF-07). */
export async function GET(req: NextRequest) {
  const codigo = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  if (!codigo) {
    return NextResponse.json({ error: "Debe indicar un código de seguimiento" }, { status: 400 });
  }
  const orden = await db.orden.findUnique({
    where: { codigo },
    include: {
      cliente: { select: { id: true, nombre: true, documento: true } },
      equipo: { select: { id: true, numeroSerie: true, tipo: true, marca: true, modelo: true } },
      tecnico: { select: { id: true, nombre: true, especialidad: true } },
      historial: { orderBy: { fecha: "asc" } },
      repuestos: true,
    },
  });
  if (!orden) {
    return NextResponse.json(
      { error: `No se encontró ninguna orden con el código ${codigo}` },
      { status: 404 }
    );
  }
  return NextResponse.json({ orden });
}
