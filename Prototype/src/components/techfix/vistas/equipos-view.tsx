"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Loader2,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Cliente, Equipo } from "@/lib/tipos";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TIPOS_EQUIPO = [
  "Celular",
  "Laptop",
  "Tablet",
  "Consola",
  "Electrodoméstico",
  "Automóvil",
] as const;

export default function EquiposView() {
  const usuario = useAppStore((s) => s.usuario);
  const rol = usuario?.rol;

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [editando, setEditando] = useState<Equipo | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargandoClientes, setCargandoClientes] = useState(false);
  const [clienteId, setClienteId] = useState("");
  const [tipo, setTipo] = useState("");
  const [numeroSerie, setNumeroSerie] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [equipoAEliminar, setEquipoAEliminar] = useState<Equipo | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await api.listarEquipos();
      setEquipos(datos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const abrirDialogo = (equipo: Equipo | null) => {
    setEditando(equipo);
    if (equipo) {
      setClienteId(String(equipo.clienteId));
      setTipo(equipo.tipo);
      setNumeroSerie(equipo.numeroSerie);
      setMarca(equipo.marca);
      setModelo(equipo.modelo);
    } else {
      setClienteId("");
      setTipo("");
      setNumeroSerie("");
      setMarca("");
      setModelo("");
    }
    setDialogoAbierto(true);
    if (clientes.length === 0) {
      setCargandoClientes(true);
      void api
        .listarClientes()
        .then((cs) => setClientes(cs))
        .catch((e) => toast.error((e as Error).message))
        .finally(() => setCargandoClientes(false));
    }
  };

  const enviarFormulario = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!clienteId || !tipo || !numeroSerie.trim() || !marca.trim() || !modelo.trim()) {
      toast.error("Complete todos los campos del equipo");
      return;
    }
    setGuardando(true);
    try {
      const datos = {
        clienteId: Number(clienteId),
        numeroSerie: numeroSerie.trim(),
        tipo,
        marca: marca.trim(),
        modelo: modelo.trim(),
      };
      if (editando) {
        await api.actualizarEquipo(editando.id, datos);
        toast.success("Equipo actualizado correctamente");
      } else {
        await api.crearEquipo(datos);
        toast.success("Equipo registrado correctamente");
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
    if (!equipoAEliminar) return;
    setEliminando(true);
    try {
      await api.eliminarEquipo(equipoAEliminar.id);
      toast.success("Equipo eliminado");
      setEquipoAEliminar(null);
      void cargar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <section aria-label="Equipos">
      {/* Encabezado de la sección */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Package className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-slate-900 md:text-2xl">Equipos</h2>
        </div>
        {rol && rol !== "TECNICO" && (
          <Button
            onClick={() => abrirDialogo(null)}
            className="rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus aria-hidden="true" /> Nuevo Equipo
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Error al cargar los equipos</AlertTitle>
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
          <span className="sr-only">Cargando equipos...</span>
        </div>
      ) : (
        <Card className="overflow-hidden rounded-xl py-0 shadow-sm">
          <Table>
            <TableHeader className="bg-blue-50">
              <TableRow className="border-b border-blue-100 hover:bg-blue-50">
                <TableHead className="h-12 px-4 font-semibold text-slate-700">
                  Nº de Serie
                </TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Tipo</TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">
                  Marca / Modelo
                </TableHead>
                <TableHead className="h-12 px-4 font-semibold text-slate-700">Cliente</TableHead>
                {rol && rol !== "TECNICO" && (
                  <TableHead className="h-12 px-4 text-right font-semibold text-slate-700">
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {equipos.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={rol && rol !== "TECNICO" ? 5 : 4}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No hay equipos registrados todavía.
                  </TableCell>
                </TableRow>
              ) : (
                equipos.map((eq) => (
                  <TableRow key={eq.id} className="hover:bg-slate-50">
                    <TableCell className="px-4 py-3 font-mono text-slate-900">
                      {eq.numeroSerie}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">{eq.tipo}</TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">
                      {eq.marca} — {eq.modelo}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-slate-700">
                      {eq.cliente?.nombre ?? <span className="text-slate-400">—</span>}
                    </TableCell>
                    {rol && rol !== "TECNICO" && (
                      <TableCell className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-10 w-10 text-slate-500 hover:text-slate-700"
                              aria-label={`Acciones del equipo ${eq.numeroSerie}`}
                            >
                              <MoreVertical aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => abrirDialogo(eq)}>
                              <Pencil aria-hidden="true" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-600"
                              onClick={() => setEquipoAEliminar(eq)}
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
            <DialogTitle>{editando ? "Editar Equipo" : "Nuevo Equipo"}</DialogTitle>
            <DialogDescription>
              {editando
                ? `Modifique los datos del equipo ${editando.numeroSerie}.`
                : "Complete los datos del equipo que pertenece a un cliente."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void enviarFormulario(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="eq-cliente">Cliente</Label>
              <Select value={clienteId} onValueChange={setClienteId}>
                <SelectTrigger id="eq-cliente" className="w-full" aria-label="Cliente del equipo">
                  <SelectValue placeholder="Seleccione un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {cargandoClientes ? (
                    <div className="flex items-center justify-center py-3">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
                    </div>
                  ) : (
                    clientes.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.nombre}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="eq-tipo">Tipo</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger id="eq-tipo" className="w-full" aria-label="Tipo de equipo">
                  <SelectValue placeholder="Seleccione un tipo" />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_EQUIPO.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="eq-serie">Nº de Serie</Label>
              <Input
                id="eq-serie"
                value={numeroSerie}
                onChange={(e) => setNumeroSerie(e.target.value)}
                placeholder="Número de serie"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="eq-marca">Marca</Label>
                <Input
                  id="eq-marca"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  placeholder="Marca"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="eq-modelo">Modelo</Label>
                <Input
                  id="eq-modelo"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  placeholder="Modelo"
                  required
                />
              </div>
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
                {editando ? "Guardar Cambios" : "Registrar Equipo"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación de eliminación */}
      <AlertDialog
        open={equipoAEliminar !== null}
        onOpenChange={(abierto) => !abierto && setEquipoAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el equipo {equipoAEliminar?.numeroSerie}. Esta acción no se puede
              deshacer. Si el equipo tiene órdenes asociadas, el sistema lo impedirá.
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
