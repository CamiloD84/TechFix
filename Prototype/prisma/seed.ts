/**
 * Seed de datos demo para TechFix Workshop.
 * Ejecutar: bun prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function haceDias(dias: number, horas = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  d.setHours(horas, 30, 0, 0);
  return d;
}

async function main() {
  // Limpieza (orden por dependencias FK)
  await db.repuesto.deleteMany();
  await db.historialEstado.deleteMany();
  await db.orden.deleteMany();
  await db.equipo.deleteMany();
  await db.cliente.deleteMany();
  await db.usuario.deleteMany();

  // ---- Usuarios / roles ----
  const admin = await db.usuario.create({
    data: { nombre: "Administrador General", email: "admin@techfix.cu", password: "123", rol: "ADMIN" },
  });
  await db.usuario.create({
    data: { nombre: "Laura Campos", email: "recepcion@techfix.cu", password: "123", rol: "RECEPCIONISTA" },
  });
  const tec1 = await db.usuario.create({
    data: { nombre: "Miguel Torres", email: "tecnico@techfix.cu", password: "123", rol: "TECNICO", especialidad: "Electrónica" },
  });
  const tec2 = await db.usuario.create({
    data: { nombre: "Sofía Ramírez", email: "sofia@techfix.cu", password: "123", rol: "TECNICO", especialidad: "Automotriz" },
  });

  // ---- Clientes ----
  const juan = await db.cliente.create({ data: { nombre: "Juan Pérez", documento: "91010256789", telefono: "+53 5234 5678", email: "juan.perez@mail.cu" } });
  const maria = await db.cliente.create({ data: { nombre: "María Gómez", documento: "92030567890", telefono: "+53 5345 6789", email: "maria.gomez@mail.cu" } });
  const carlos = await db.cliente.create({ data: { nombre: "Carlos Ruiz", documento: "88051212345", telefono: "+53 5456 7890", email: "carlos.ruiz@mail.cu" } });
  const ana = await db.cliente.create({ data: { nombre: "Ana Torres", documento: "95082043210", telefono: "+53 5567 8901", email: "ana.torres@mail.cu" } });
  const luis = await db.cliente.create({ data: { nombre: "Luis Fernández", documento: "90061511223", telefono: "+53 5678 9012", email: "luis.fernandez@mail.cu" } });
  const elena = await db.cliente.create({ data: { nombre: "Elena Díaz", documento: "97030155667", telefono: "+53 5789 0123", email: "elena.diaz@mail.cu" } });

  // ---- Equipos ----
  const lapLenovo = await db.equipo.create({ data: { numeroSerie: "LT-1001", tipo: "Laptop", marca: "Lenovo", modelo: "IdeaPad 3", clienteId: juan.id } });
  const celSamsung = await db.equipo.create({ data: { numeroSerie: "MO-2002", tipo: "Celular", marca: "Samsung", modelo: "Galaxy A54", clienteId: maria.id } });
  const autoRenault = await db.equipo.create({ data: { numeroSerie: "AU-3003", tipo: "Automóvil", marca: "Renault", modelo: "Sandero Expression", clienteId: carlos.id } });
  const lavMabe = await db.equipo.create({ data: { numeroSerie: "EL-4004", tipo: "Electrodoméstico", marca: "Mabe", modelo: "LMA70", clienteId: ana.id } });
  const lapHP = await db.equipo.create({ data: { numeroSerie: "LT-1005", tipo: "Laptop", marca: "HP", modelo: "Pavilion 15", clienteId: luis.id } });
  const ps5 = await db.equipo.create({ data: { numeroSerie: "CO-6006", tipo: "Consola", marca: "Sony", modelo: "PlayStation 5", clienteId: elena.id } });

  // ---- Órdenes con historial (máquina de estados) ----
  await db.orden.create({
    data: {
      codigo: "SRV-001",
      descripcion: "El equipo no enciende y la pantalla permanece en negro.",
      estado: "EN_DIAGNOSTICO",
      clienteId: juan.id,
      equipoId: lapLenovo.id,
      tecnicoId: tec1.id,
      fechaIngreso: haceDias(5, 9),
      historial: {
        create: [
          { estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Equipo recibido en mostrador.", fecha: haceDias(5, 9) },
          { estadoAnterior: "RECIBIDO", estadoNuevo: "EN_DIAGNOSTICO", usuario: "Miguel Torres", observacion: "Se sospecha falla del flex o de la tarjeta gráfica.", fecha: haceDias(4, 11) },
        ],
      },
    },
  });

  await db.orden.create({
    data: {
      codigo: "SRV-002",
      descripcion: "La pantalla táctil no responde en la mitad inferior.",
      estado: "RECIBIDO",
      clienteId: maria.id,
      equipoId: celSamsung.id,
      fechaIngreso: haceDias(4, 10),
      historial: {
        create: [{ estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Equipo recibido en mostrador.", fecha: haceDias(4, 10) }],
      },
    },
  });

  await db.orden.create({
    data: {
      codigo: "SRV-003",
      descripcion: "Ruido metálico al frenar y vibración en el volante.",
      estado: "EN_REPARACION",
      clienteId: carlos.id,
      equipoId: autoRenault.id,
      tecnicoId: tec2.id,
      fechaIngreso: haceDias(6, 8),
      historial: {
        create: [
          { estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Vehículo ingresado al taller.", fecha: haceDias(6, 8) },
          { estadoAnterior: "RECIBIDO", estadoNuevo: "EN_DIAGNOSTICO", usuario: "Sofía Ramírez", observacion: "Desgaste de pastillas y discos delanteros.", fecha: haceDias(5, 9) },
          { estadoAnterior: "EN_DIAGNOSTICO", estadoNuevo: "EN_REPARACION", usuario: "Sofía Ramírez", observacion: "Se inicia cambio de pastillas de freno.", fecha: haceDias(3, 14) },
        ],
      },
      repuestos: {
        create: [{ descripcion: "Pastillas de freno delanteras", costo: 45.0, estado: "SOLICITADO" }],
      },
    },
  });

  await db.orden.create({
    data: {
      codigo: "SRV-004",
      descripcion: "La lavadora no centrifuga y hace ruido en el tambor.",
      estado: "LISTO",
      clienteId: ana.id,
      equipoId: lavMabe.id,
      tecnicoId: tec1.id,
      fechaIngreso: haceDias(8, 9),
      historial: {
        create: [
          { estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Equipo recibido en mostrador.", fecha: haceDias(8, 9) },
          { estadoAnterior: "RECIBIDO", estadoNuevo: "EN_DIAGNOSTICO", usuario: "Miguel Torres", observacion: "Correa desgastada y rodamiento flojo.", fecha: haceDias(7, 10) },
          { estadoAnterior: "EN_DIAGNOSTICO", estadoNuevo: "EN_REPARACION", usuario: "Miguel Torres", observacion: "Cambio de correa de transmisión.", fecha: haceDias(6, 11) },
          { estadoAnterior: "EN_REPARACION", estadoNuevo: "LISTO", usuario: "Miguel Torres", observacion: "Reparación finalizada, prueba de lavado exitosa.", fecha: haceDias(1, 13) },
        ],
      },
      repuestos: {
        create: [{ descripcion: "Correa de transmisión", costo: 12.5, estado: "INSTALADO" }],
      },
    },
  });

  await db.orden.create({
    data: {
      codigo: "SRV-005",
      descripcion: "El equipo sobrecalienta y se apaga solo.",
      estado: "ENTREGADO",
      clienteId: luis.id,
      equipoId: lapHP.id,
      tecnicoId: tec1.id,
      fechaIngreso: haceDias(12, 9),
      fechaEntrega: haceDias(3, 16),
      historial: {
        create: [
          { estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Equipo recibido en mostrador.", fecha: haceDias(12, 9) },
          { estadoAnterior: "RECIBIDO", estadoNuevo: "EN_DIAGNOSTICO", usuario: "Miguel Torres", observacion: "Sistema de refrigeración obstruido.", fecha: haceDias(11, 10) },
          { estadoAnterior: "EN_DIAGNOSTICO", estadoNuevo: "EN_REPARACION", usuario: "Miguel Torres", observacion: "Limpieza profunda y cambio de pasta térmica.", fecha: haceDias(9, 12) },
          { estadoAnterior: "EN_REPARACION", estadoNuevo: "LISTO", usuario: "Miguel Torres", observacion: "Temperaturas estables en pruebas de estrés.", fecha: haceDias(4, 15) },
          { estadoAnterior: "LISTO", estadoNuevo: "ENTREGADO", usuario: "Laura Campos", observacion: "Equipo entregado y firmado por el cliente.", fecha: haceDias(3, 16) },
        ],
      },
      repuestos: {
        create: [{ descripcion: "Pasta térmica + servicio de limpieza", costo: 8.0, estado: "INSTALADO" }],
      },
    },
  });

  await db.orden.create({
    data: {
      codigo: "SRV-006",
      descripcion: "La consola no da imagen por el puerto HDMI.",
      estado: "ESPERA_REPUESTO",
      clienteId: elena.id,
      equipoId: ps5.id,
      tecnicoId: tec1.id,
      fechaIngreso: haceDias(2, 10),
      historial: {
        create: [
          { estadoAnterior: null, estadoNuevo: "RECIBIDO", usuario: "Laura Campos", observacion: "Equipo recibido en mostrador.", fecha: haceDias(2, 10) },
          { estadoAnterior: "RECIBIDO", estadoNuevo: "EN_DIAGNOSTICO", usuario: "Miguel Torres", observacion: "Puerto HDMI dañado por uso continuo.", fecha: haceDias(1, 11) },
          { estadoAnterior: "EN_DIAGNOSTICO", estadoNuevo: "ESPERA_REPUESTO", usuario: "Miguel Torres", observacion: "Se solicitó puerto HDMI de repuesto al proveedor.", fecha: haceDias(1, 15) },
        ],
      },
      repuestos: {
        create: [{ descripcion: "Puerto HDMI de repuesto", costo: 15.0, estado: "SOLICITADO" }],
      },
    },
  });

  console.log("Seed completo:");
  console.log(`  Usuarios: ${await db.usuario.count()} (admin=${admin.email})`);
  console.log(`  Clientes: ${await db.cliente.count()}`);
  console.log(`  Equipos:  ${await db.equipo.count()}`);
  console.log(`  Ordenes:  ${await db.orden.count()} (tecnicos tec1=${tec1.nombre}, tec2=${tec2.nombre})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
