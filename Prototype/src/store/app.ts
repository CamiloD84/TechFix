"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Rol } from "@/lib/tipos";

export type Vista = "portal" | "login" | "dashboard";
export type Seccion = "ordenes" | "clientes" | "equipos" | "reportes";

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  especialidad?: string | null;
}

interface AppState {
  vista: Vista;
  seccion: Seccion;
  usuario: UsuarioSesion | null;
  irAPortal: () => void;
  irALogin: () => void;
  entrarDashboard: (usuario: UsuarioSesion) => void;
  setSeccion: (seccion: Seccion) => void;
  cerrarSesion: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      vista: "portal",
      seccion: "ordenes",
      usuario: null,
      irAPortal: () => set({ vista: "portal" }),
      irALogin: () => set({ vista: "login" }),
      entrarDashboard: (usuario) => set({ usuario, vista: "dashboard", seccion: "ordenes" }),
      setSeccion: (seccion) => set({ seccion }),
      cerrarSesion: () => set({ usuario: null, vista: "portal", seccion: "ordenes" }),
    }),
    {
      name: "techfix-sesion",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ usuario: state.usuario }) as unknown as AppState,
      skipHydration: true,
    }
  )
);

/** Restaura la sesión persistida en localStorage (llamar desde un efecto). */
export async function hidratarSesion(): Promise<void> {
  try {
    await useAppStore.persist.rehydrate();
  } catch {
    // localStorage no disponible
  }
  const usuario = useAppStore.getState().usuario;
  if (usuario) {
    useAppStore.setState({ vista: "dashboard", seccion: "ordenes" });
  }
}
