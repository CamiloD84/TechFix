"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  LogOut,
  Menu,
  Package,
  User,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAppStore, type Seccion } from "@/store/app";
import { ROL_LABEL } from "@/lib/estados";
import type { Rol } from "@/lib/tipos";
import { TechFixMarca } from "@/components/techfix/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import OrdenesView from "@/components/techfix/vistas/ordenes-view";
import ClientesView from "@/components/techfix/vistas/clientes-view";
import EquiposView from "@/components/techfix/vistas/equipos-view";
import ReportesView from "@/components/techfix/vistas/reportes-view";

interface ItemNav {
  id: Seccion;
  etiqueta: string;
  icono: LucideIcon;
  roles: Rol[];
}

/** Ítems de navegación con su filtro de roles (RF-03). */
const ITEMS_NAV: ItemNav[] = [
  { id: "clientes", etiqueta: "Clientes", icono: Users, roles: ["ADMIN", "RECEPCIONISTA"] },
  { id: "equipos", etiqueta: "Equipos", icono: Package, roles: ["ADMIN", "RECEPCIONISTA"] },
  {
    id: "ordenes",
    etiqueta: "Órdenes",
    icono: ClipboardList,
    roles: ["ADMIN", "RECEPCIONISTA", "TECNICO"],
  },
  { id: "reportes", etiqueta: "Reportes", icono: BarChart3, roles: ["ADMIN"] },
];

/** Botón de ítem de navegación de la sidebar / sheet. */
function BotonNav({
  icono: Icono,
  etiqueta,
  activo,
  onClick,
}: {
  icono: LucideIcon;
  etiqueta: string;
  activo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={activo ? "page" : undefined}
      className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors ${
        activo ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/10"
      }`}
    >
      <Icono className="h-4 w-4 shrink-0" aria-hidden="true" />
      {etiqueta}
    </button>
  );
}

/** Botón de cierre de sesión compartido por sidebar y sheet. */
function BotonCerrarSesion({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-white/10"
    >
      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
      Cerrar Sesión
    </button>
  );
}

export default function Dashboard() {
  const usuario = useAppStore((s) => s.usuario);
  const seccion = useAppStore((s) => s.seccion);
  const setSeccion = useAppStore((s) => s.setSeccion);
  const cerrarSesion = useAppStore((s) => s.cerrarSesion);

  const [menuAbierto, setMenuAbierto] = useState(false);

  const items = useMemo(
    () => (usuario ? ITEMS_NAV.filter((i) => i.roles.includes(usuario.rol)) : []),
    [usuario]
  );

  // Si la sección persistida no corresponde al rol actual, volver a "ordenes".
  useEffect(() => {
    if (usuario && !items.some((i) => i.id === seccion)) {
      setSeccion("ordenes");
    }
  }, [usuario, items, seccion, setSeccion]);

  if (!usuario) return null;

  const inicial = usuario.nombre.charAt(0).toUpperCase();

  return (
    <div className="flex h-full w-full overflow-hidden bg-slate-50">
      {/* Sidebar de escritorio */}
      <aside
        aria-label="Barra lateral de navegación"
        className="hidden w-64 shrink-0 flex-col bg-[#0F2A4C] text-slate-200 lg:flex"
      >
        <div className="flex justify-center py-6">
          <TechFixMarca tema="oscuro" tamanoIcono={48} />
        </div>
        <nav aria-label="Navegación principal" className="mt-4 flex flex-col gap-1 px-3">
          {items.map((item) => (
            <BotonNav
              key={item.id}
              icono={item.icono}
              etiqueta={item.etiqueta}
              activo={seccion === item.id}
              onClick={() => setSeccion(item.id)}
            />
          ))}
        </nav>
        <div className="mt-auto px-3 pb-5">
          <Separator className="mb-3 bg-white/10" />
          <BotonCerrarSesion onClick={cerrarSesion} />
        </div>
      </aside>

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-4 md:px-8">
          {/* Hamburguesa (móvil) */}
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 text-slate-700 lg:hidden"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú de navegación"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>

          {/* Bienvenida + menú de usuario */}
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-medium text-slate-700 sm:block">
              Bienvenido, {ROL_LABEL[usuario.rol]}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Menú de usuario"
                  className="flex h-11 items-center gap-1 rounded-lg px-1 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-blue-600 text-white">
                      {inicial !== "" ? inicial : <User className="h-4 w-4" aria-hidden="true" />}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-semibold text-slate-900">{usuario.nombre}</p>
                  <p className="text-xs text-slate-500">{usuario.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={cerrarSesion}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="text-red-600" aria-hidden="true" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="scroll-fino flex-1 overflow-y-auto p-4 md:p-8">
          {seccion === "ordenes" && <OrdenesView />}
          {seccion === "clientes" && <ClientesView />}
          {seccion === "equipos" && <EquiposView />}
          {seccion === "reportes" && <ReportesView />}
        </main>
      </div>

      {/* Navegación móvil */}
      <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
        <SheetContent side="left" className="w-72 bg-[#0F2A4C] text-slate-200 sm:max-w-xs">
          <SheetHeader className="sr-only">
            <SheetTitle>Menú de navegación</SheetTitle>
            <SheetDescription>Secciones del panel de TechFix Workshop</SheetDescription>
          </SheetHeader>
          <div className="flex justify-center py-6">
            <TechFixMarca tema="oscuro" tamanoIcono={48} />
          </div>
          <nav aria-label="Navegación principal" className="flex flex-col gap-1 px-3">
            {items.map((item) => (
              <BotonNav
                key={item.id}
                icono={item.icono}
                etiqueta={item.etiqueta}
                activo={seccion === item.id}
                onClick={() => {
                  setSeccion(item.id);
                  setMenuAbierto(false);
                }}
              />
            ))}
          </nav>
          <div className="mt-auto px-3 pb-6">
            <Separator className="mb-3 bg-white/10" />
            <BotonCerrarSesion onClick={cerrarSesion} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
