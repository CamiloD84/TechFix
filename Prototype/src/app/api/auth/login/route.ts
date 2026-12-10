import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** POST /api/auth/login — autenticación por roles (RF-10). */
export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as { email?: string; password?: string };
    if (!email || !password) {
      return NextResponse.json({ error: "Correo y contraseña son obligatorios" }, { status: 400 });
    }
    const usuario = await db.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!usuario || usuario.password !== password || !usuario.activo) {
      return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
    }
    return NextResponse.json({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      especialidad: usuario.especialidad,
    });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
