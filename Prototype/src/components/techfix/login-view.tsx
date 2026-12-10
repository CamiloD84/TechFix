"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/app";
import { TechFixLogo } from "@/components/techfix/logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Contraseña única de las cuentas de demostración del prototipo. */
const CLAVE_DEMO = "123";

const CUENTAS_DEMO = [
  { rol: "Administrador", email: "admin@techfix.cu" },
  { rol: "Recepcionista", email: "recepcion@techfix.cu" },
  { rol: "Técnico", email: "tecnico@techfix.cu" },
] as const;

/**
 * Vista de acceso: autenticación para el panel administrativo y técnico.
 */
export default function LoginView() {
  const irAPortal = useAppStore((s) => s.irAPortal);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      const usuario = await api.login(email.trim(), password);
      useAppStore.getState().entrarDashboard(usuario);
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Error inesperado al iniciar sesión");
    } finally {
      setCargando(false);
    }
  }

  function usarCuenta(cuentaDemo: string) {
    setEmail(cuentaDemo);
    setPassword(CLAVE_DEMO);
    setError(null);
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md border-slate-200 shadow-lg">
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col items-center text-center">
            <TechFixLogo tamano={56} />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Iniciar Sesión</h1>
            <p className="mt-1 text-sm text-slate-500">
              Acceso al panel administrativo y técnico
            </p>
          </div>

          <form onSubmit={alEnviar} className="flex flex-col gap-4" aria-label="Formulario de inicio de sesión">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="correo@techfix.cu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={cargando}
                className="h-11 rounded-xl bg-white"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={cargando}
                className="h-11 rounded-xl bg-white"
              />
            </div>

            {error ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              disabled={cargando}
              className="h-11 w-full gap-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
            >
              {cargando ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
              {cargando ? "Verificando..." : "Iniciar Sesión"}
            </Button>
          </form>

          {/* Cuentas de demostración */}
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-xs font-semibold text-blue-900">
              Cuentas de prueba (contraseña: {CLAVE_DEMO})
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {CUENTAS_DEMO.map((cuenta) => (
                <li
                  key={cuenta.email}
                  className="flex items-center justify-between gap-2 rounded-md px-1 py-1"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700">{cuenta.rol}</p>
                    <p className="truncate font-mono text-xs text-slate-500">{cuenta.email}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={cargando}
                    onClick={() => usarCuenta(cuenta.email)}
                    className="h-7 shrink-0 rounded-full border-blue-200 bg-white px-3 text-xs text-blue-700 hover:bg-blue-100"
                  >
                    Usar
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={irAPortal}
            className="mx-auto h-11 rounded-xl text-sm text-slate-500 hover:text-slate-700"
          >
            ← Volver al portal
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
