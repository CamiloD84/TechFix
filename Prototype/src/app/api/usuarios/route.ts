import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** GET /api/usuarios?rol=TECNICO — usuarios del sistema (sin datos sensibles). */
export async function GET(req: NextRequest) {
  const rol = req.nextUrl.searchParams.get("rol");
  const usuarios = await db.usuario.findMany({
    where: rol ? { rol, activo: true } : { activo: true },
    orderBy: { nombre: "asc" },
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      especialidad: true,
    },
  });
  return NextResponse.json(usuarios);
}
