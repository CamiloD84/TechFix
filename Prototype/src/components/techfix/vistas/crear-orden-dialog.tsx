"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Cliente, Equipo, UsuarioSesion } from "@/lib/tipos";
import { useAppStore } from "@/store/app";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface CrearOrdenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreada: () => void;
}

export default function CrearOrdenDialog({
  open,
  onOpenChange,
  onCreada,
}: CrearOrdenDialogProps) {
  const usuario = useAppStore((s) => s.usuario);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [tecnicos, setTecnicos] = useState<UsuarioSesion[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(false);

  const [clienteId, setClienteId] = useState("");
  const [equipoId, setEquipoId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tecnicoId, setTecnicoId] = useState("sin");
  const [guardando, setGuardando] = useState(false);

  // Resetear el formulario cada vez que se abre el diálogo.
  useEffect(() => {
    if (open) {
      setClienteId("");
      setEquipoId("");
      setDescripcion("");
      setTecnicoId("sin");
    }
  }, [open]);

  // Cargar catálogos (clientes, equipos, técnicos) al abrir.
  useEffect(() => {
    if (!open) return;
    let activo = true;
    setCargandoDatos(true);
    void (async () => {
      try {
        const [cs, es, ts] = await Promise.all([
          api.listarClientes(),
          api.listarEquipos(),
          api.listarTecnicos(),
        ]);
        if (!activo) return;
        setClientes(cs);
        setEquipos(es);
        setTecnicos(ts);
      } catch (e) {
        toast.error((e as Error).message);
      } finally {
        if (activo) setCargandoDatos(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, [open]);

  const equiposDelCliente = clienteId
    ? equipos.filter((eq) => eq.clienteId === Number(clienteId))
    : [];

  const puedeEnviar =
    clienteId !== "" && equipoId !== "" && descripcion.trim() !== "" && !guardando;

  const enviar = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!clienteId || !equipoId || !descripcion.trim()) {
      toast.error("Complete el cliente, el equipo y la descripción de la falla");
      return;
    }
    setGuardando(true);
    try {
      const orden = await api.crearOrden({
        clienteId: Number(clienteId),
        equipoId: Number(equipoId),
        descripcion: descripcion.trim(),
        tecnicoId: tecnicoId !== "sin" ? Number(tecnicoId) : null,
        usuario: usuario?.nombre,
      });
      toast.success(`Orden ${orden.codigo} creada correctamente`);
      onCreada();
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear Orden de Servicio</DialogTitle>
          <DialogDescription>
            El sistema generará automáticamente el código de seguimiento (ej. SRV-007)
          </DialogDescription>
        </DialogHeader>

        {cargandoDatos ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
            <span className="sr-only">Cargando datos del formulario...</span>
          </div>
        ) : (
          <form onSubmit={(e) => void enviar(e)} className="flex flex-col gap-4">
            {/* Cliente */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="orden-cliente">Cliente</Label>
              <Select
                value={clienteId}
                onValueChange={(v) => {
                  setClienteId(v);
                  setEquipoId("");
                }}
              >
                <SelectTrigger id="orden-cliente" className="w-full" aria-label="Cliente">
                  <SelectValue placeholder="Seleccione un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Equipo (depende del cliente) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="orden-equipo">Equipo</Label>
              <Select
                value={equipoId}
                onValueChange={setEquipoId}
                disabled={!clienteId}
              >
                <SelectTrigger id="orden-equipo" className="w-full" aria-label="Equipo">
                  <SelectValue
                    placeholder={clienteId ? "Seleccione un equipo" : "Seleccione primero un cliente"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {equiposDelCliente.map((eq) => (
                    <SelectItem key={eq.id} value={String(eq.id)}>
                      {eq.tipo} — {eq.marca} {eq.modelo} ({eq.numeroSerie})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {clienteId !== "" && equiposDelCliente.length === 0 && (
                <p className="text-xs text-amber-600">
                  Este cliente no tiene equipos registrados. Regístrelos en la sección Equipos.
                </p>
              )}
            </div>

            {/* Descripción de la falla */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="orden-descripcion">Descripción de la falla</Label>
              <Textarea
                id="orden-descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describa la falla reportada por el cliente..."
                rows={4}
                required
              />
            </div>

            {/* Técnico (opcional) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="orden-tecnico">Técnico (opcional)</Label>
              <Select value={tecnicoId} onValueChange={setTecnicoId}>
                <SelectTrigger id="orden-tecnico" className="w-full" aria-label="Técnico asignado">
                  <SelectValue placeholder="Sin asignar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sin">Sin asignar</SelectItem>
                  {tecnicos.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.nombre}
                      {t.especialidad ? ` (${t.especialidad})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Acciones */}
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={guardando}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled={!puedeEnviar}
              >
                {guardando && <Loader2 className="animate-spin" aria-hidden="true" />}
                Crear Orden
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
