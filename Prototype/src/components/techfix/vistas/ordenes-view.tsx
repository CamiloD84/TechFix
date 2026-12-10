"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ClipboardList,
  Eye,
  Loader2,
  MoreVertical,
  Plus,
  RefreshCw,
  Trash2,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { OrdenLista } from "@/lib/tipos";
import { useAppStore } from "@/store/app";
import { EstadoBadge } from "@/components/techfix/estado-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CrearOrdenDialog from "@/components/techfix/vistas/crear-orden-dialog";
import OrdenDetalleDialog from "@/components/techfix/vistas/orden-detalle-dialog";

export default function OrdenesView() {
  const usuario = useAppStore((s) => s.usuario);
  const rol = usuario?.rol;

  const [ordenes, setOrdenes] = useState<OrdenLista[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [detalleId, setDetalleId] = useState<number | null>(null);
  const [detalleAbierto, setDetalleAbierto] = useState(false);
  const [ordenAEliminar, setOrdenAEliminar] = useState<OrdenLista | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await api.listarOrdenes();
      setOrdenes(datos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const abrirDetalle = (id: number) => {
    setDetalleId(id);
    setDetalleAbierto(true);
  };

  const confirmarEliminar = async () => {
    if (!ordenAEliminar) return;
    setEliminando(true);
    try {
      await api.eliminarOrden(ordenAEliminar.id);
      toast.success("Orden eliminada");
      setOrdenAEliminar(null);
      void cargar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <section aria-label="Órdenes de reparación">
      {/* Encabezado de la sección */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-slate-900 md:text-2xl">Órdenes de Reparación</h2>
        </div>
        {rol && rol !== "TECNICO" && (
          <Button
            onClick={() => setCrearAbierto(true)}
            className="gap-1.5 rounded-lg bg-green-500 text-white hover:bg-green-600"
          >
            <Plus aria-hidden="true" /> Crear Orden
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Error al cargar las órdenes</AlertTitle>
          <AlertDescription>
            <span>{error}</span>
            <Button
              variant="outline"
              size="sm"
              className="mt-1 w-fit"
              onClick={() => void cargar()}
            >
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {cargando ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
          <span className="sr-only">Cargando órdenes...</span>
        </div>
      ) : (
        <Card className="overflow-hidden rounded-xl py-0 shadow-sm">
          <Table>
            <TableHeader className="bg-blue-50">
              <TableRow className="border-b border-blue-100 hover:bg-blue-50">
                <TableHead className="h-12 px-4 font-semibold text-slate-700">
                  Código de Orden
                </TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Cliente</TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Estado</TableHead>
                <TableHead className="h-12 px-4 text-right font-semibold text-slate-700">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ordenes.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={4}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No hay órdenes registradas todavía. Cree la primera con el botón “Crear Orden”.
                  </TableCell>
                </TableRow>
              ) : (
                ordenes.map((o) => (
                  <TableRow
                    key={o.id}
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => abrirDetalle(o.id)}
                  >
                    <TableCell className="px-4 py-3 font-mono font-semibold text-slate-900">
                      {o.codigo}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">{o.cliente.nombre}</TableCell>
                    <TableCell className="px-4 py-3">
                      <EstadoBadge estado={o.estado} />
                    </TableCell>
                    <TableCell
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 text-slate-500 hover:text-slate-700"
                            aria-label={`Acciones de la orden ${o.codigo}`}
                          >
                            <MoreVertical aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuItem onClick={() => abrirDetalle(o.id)}>
                            <Eye aria-hidden="true" /> Ver Detalle
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => abrirDetalle(o.id)}>
                            <RefreshCw aria-hidden="true" /> Cambiar Estado
                          </DropdownMenuItem>
                          {(rol === "ADMIN" || rol === "RECEPCIONISTA") && (
                            <DropdownMenuItem onClick={() => abrirDetalle(o.id)}>
                              <UserCog aria-hidden="true" /> Asignar Técnico
                            </DropdownMenuItem>
                          )}
                          {rol === "ADMIN" && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600 focus:text-red-600"
                                onClick={() => setOrdenAEliminar(o)}
                              >
                                <Trash2 className="text-red-600" aria-hidden="true" /> Eliminar
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Diálogo de creación */}
      <CrearOrdenDialog
        open={crearAbierto}
        onOpenChange={setCrearAbierto}
        onCreada={() => void cargar()}
      />

      {/* Diálogo de detalle */}
      <OrdenDetalleDialog
        ordenId={detalleId}
        open={detalleAbierto}
        onOpenChange={setDetalleAbierto}
        onActualizada={() => void cargar()}
      />

      {/* Confirmación de eliminación (solo ADMIN) */}
      <AlertDialog
        open={ordenAEliminar !== null}
        onOpenChange={(abierto) => !abierto && setOrdenAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar orden?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará la orden {ordenAEliminar?.codigo} y su historial. Esta acción no se
              puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={eliminando}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={eliminando}
              onClick={(e) => {
                e.preventDefault();
                void confirmarEliminar();
              }}
            >
              {eliminando && <Loader2 className="animate-spin" aria-hidden="true" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
