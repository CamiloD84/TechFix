# TechFix - Prototipo de Gestion de Ordenes de Servicio

Prototipo funcional desarrollado con **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + shadcn/ui + Prisma (SQLite)**.

Incluye:
- Portal publico de consulta de estado de reparacion por codigo de orden
- Login con roles (ADMIN / RECEPCIONISTA / TECNICO)
- Gestion de clientes, equipos y ordenes de servicio
- Maquina de estados de la orden con historial auditable
- Registro de repuestos por orden
- Reportes y estadisticas

---

## Requisitos

- **Node.js 20+** (o Bun 1.1+)
- npm, pnpm o bun como gestor de paquetes

## Instalacion

```bash
# 1. Instalar dependencias
npm install        # o: pnpm install / bun install

# 2. Configurar la base de datos
#    (el archivo .env ya viene incluido con la ruta relativa)
#    Si no existiera, crear .env en la raiz con:
#    DATABASE_URL="file:../db/custom.db"

# 3. Generar el cliente de Prisma y crear la base de datos
npx prisma generate
npx prisma db push

# 4. Cargar datos de prueba (seed)
npx tsx prisma/seed.ts

# 5. Iniciar el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

> Con Bun los comandos equivalentes son: `bun install`, `bunx prisma generate`,
> `bunx prisma db push`, `bun prisma/seed.ts`, `bun run dev`.

## Usuarios de prueba (contrasena: `123`)

| Rol          | Email                   |
|--------------|-------------------------|
| ADMIN        | admin@techfix.cu        |
| RECEPCIONISTA| recepcion@techfix.cu    |
| TECNICO      | tecnico@techfix.cu      |
| TECNICO      | sofia@techfix.cu        |

## Estructura del proyecto

```
src/
  app/
    page.tsx                  # Vista principal (portal + login + dashboard)
    api/
      auth/login/route.ts     # Autenticacion
      clientes/               # CRUD clientes
      equipos/                # CRUD equipos
      ordenes/                # CRUD ordenes + repuestos
      consulta/route.ts       # Consulta publica por codigo
      reportes/route.ts       # Metricas y reportes
      usuarios/route.ts       # Gestion de usuarios
  components/
    techfix/                  # Componentes del dominio
    ui/                       # Componentes shadcn/ui
  lib/                        # Tipos, cliente API, estados, db
  store/                      # Estado global (Zustand)
prisma/
  schema.prisma               # Modelo de datos
  seed.ts                     # Datos de prueba
db/
  custom.db                   # Base de datos SQLite
```

## Scripts disponibles

| Comando           | Descripcion                              |
|-------------------|------------------------------------------|
| `npm run dev`     | Servidor de desarrollo (puerto 3000)     |
| `npm run build`   | Build de produccion                      |
| `npm run start`   | Servidor de produccion                   |
| `npm run lint`    | Linter (ESLint)                          |
| `npm run db:push` | Sincronizar schema con la base de datos  |
