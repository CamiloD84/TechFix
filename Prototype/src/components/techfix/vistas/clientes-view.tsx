"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Loader2,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Cliente } from "@/lib/tipos";
import { useAppStore } from "@/store/app";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ClientesView() {
  const usuario = useAppStore((s) => s.usuario);
  const rol = usuario?.rol;

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [clienteAEliminar, setClienteAEliminar] = useState<Cliente | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await api.listarClientes();
      setClientes(datos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const abrirCrear = () => {
    setEditando(null);
    setNombre("");
    setDocumento("");
    setTelefono("");
    setEmail("");
    setDialogoAbierto(true);
  };

  const abrirEditar = (c: Cliente) => {
    setEditando(c);
    setNombre(c.nombre);
    setDocumento(c.documento);
    setTelefono(c.telefono);
    setEmail(c.email ?? "");
    setDialogoAbierto(true);
  };

  const enviarFormulario = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!nombre.trim() || !documento.trim() || !telefono.trim()) {
      toast.error("Nombre, documento y teléfono son obligatorios");
      return;
    }
    setGuardando(true);
    try {
      const datos = {
        nombre: nombre.trim(),
        documento: documento.trim(),
        telefono: telefono.trim(),
        email: email.trim() || undefined,
      };
      if (editando) {
        await api.actualizarCliente(editando.id, datos);
        toast.success("Cliente actualizado correctamente");
      } else {
        await api.crearCliente(datos);
        toast.success("Cliente registrado correctamente");
      }
      setDialogoAbierto(false);
      void cargar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!clienteAEliminar) return;
    setEliminando(true);
    try {
      await api.eliminarCliente(clienteAEliminar.id);
      toast.success("Cliente eliminado");
      setClienteAEliminar(null);
      void cargar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <section aria-label="Clientes">
      {/* Encabezado de la sección */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Users className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-slate-900 md:text-2xl">Clientes</h2>
        </div>
        {rol && rol !== "TECNICO" && (
          <Button
            onClick={abrirCrear}
            className="rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus aria-hidden="true" /> Nuevo Cliente
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Error al cargar los clientes</AlertTitle>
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
          <span className="sr-only">Cargando clientes...</span>
        </div>
      ) : (
        <Card className="overflow-hidden rounded-xl py-0 shadow-sm">
          <Table>
            <TableHeader className="bg-blue-50">
              <TableRow className="border-b border-blue-100 hover:bg-blue-50">
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Nombre</TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Documento</TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Teléfono</TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Email</TableHead>
                <TableHead className="h-12 px-4 text-center font-semibold text-slate-700">
                  Equipos
                </TableHead>
                <TableHead className="h-12 px-4 text-center font-semibold text-slate-700">
                  Órdenes
                </TableHead>
                {rol && rol !== "TECNICO" && (
                  <TableHead className="h-12 px-4 text-right font-semibold text-slate-700">
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientes.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={rol && rol !== "TECNICO" ? 7 : 6}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No hay clientes registrados todavía.
                  </TableCell>
                </TableRow>
              ) : (
                clientes.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="px-4 py-3 font-medium text-slate-900">
                      {c.nombre}
                    </TableCell>
                    <TableCell className="px-4 py-3 font-mono text-slate-700">
                      {c.documento}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">{c.telefono}</TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">
                      {c.email ? c.email : <span className="text-slate-400">—</span>}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-center text-slate-700">
                      {c._count?.equipos ?? 0}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-center text-slate-700">
                      {c._count?.ordenes ?? 0}
                    </TableCell>
                    {rol && rol !== "TECNICO" && (
                      <TableCell className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-10 w-10 text-slate-500 hover:text-slate-700"
                              aria-label={`Acciones del cliente ${c.nombre}`}
                            >
                              <MoreVertical aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => abrirEditar(c)}>
                              <Pencil aria-hidden="true" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-600"
                              onClick={() => setClienteAEliminar(c)}
                            >
                              <Trash2 className="text-red-600" aria-hidden="true" /> Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Diálogo de formulario (crear / editar) */}
      <Dialog
        open={dialogoAbierto}
        onOpenChange={(abierto) => !guardando && setDialogoAbierto(abierto)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
            <DialogDescription>
              {editando
                ? `Modifique los datos del cliente “${editando.nombre}”.`
                : "Complete los datos del nuevo cliente para registrarle equipos y órdenes."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void enviarFormulario(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cli-nombre">Nombre</Label>
              <Input
                id="cli-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre completo"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cli-documento">Documento</Label>
              <Input
                id="cli-documento"
                value={documento}
                onChange={(e) => setDocumento(e.target.value)}
                placeholder="Documento de identidad"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cli-telefono">Teléfono</Label>
              <Input
                id="cli-telefono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Teléfono de contacto"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cli-email">Email (opcional)</Label>
              <Input
                id="cli-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogoAbierto(false)}
                disabled={guardando}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled={guardando}
              >
                {guardando && <Loader2 className="animate-spin" aria-hidden="true" />}
                {editando ? "Guardar Cambios" : "Registrar Cliente"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación de eliminación */}
      <AlertDialog
        open={clienteAEliminar !== null}
        onOpenChange={(abierto) => !abierto && setClienteAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el cliente “{clienteAEliminar?.nombre}” y sus datos. Esta acción no se
              puede deshacer. Si el cliente tiene órdenes asociadas, el sistema lo impedirá.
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
