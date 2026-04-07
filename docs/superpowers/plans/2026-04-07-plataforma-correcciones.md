# Plataforma de Correcciones — Plan de Implementación

> **ESTADO: IMPLEMENTACIÓN COMPLETA** — Todas las fases (1, 2, 3) implementadas y commiteadas.
> Tags de checkpoint: `checkpoint-fase1`, `checkpoint-fase2`, `checkpoint-fase3`.
> 41 tests unitarios pasan. Pendiente: migración de BD (`npx prisma migrate dev --name init`), seed (`npx prisma db seed`), verificación de build (`npm run build`).

> **Para agentes:** SUB-SKILL REQUERIDO: Usar `superpowers:subagent-driven-development` (recomendado) o `superpowers:executing-plans` para implementar este plan tarea por tarea. Los pasos usan sintaxis checkbox (`- [ ]`) para seguimiento.

**Goal:** Construir una plataforma web interna para docentes universitarios que centralice el ciclo de vida de correcciones de trabajos prácticos, desde la carga hasta la aprobación final.

**Architecture:** Monolito Next.js 14 (App Router) con rutas de API propias, PostgreSQL gestionado con Prisma ORM. Autenticación con NextAuth.js usando credentials provider (email + password). UI con Tailwind CSS y shadcn/ui. Plan dividido en 3 fases con checkpoints explícitos entre cada una.

**Tech Stack:** Next.js 14 (App Router), TypeScript, PostgreSQL, Prisma, NextAuth.js v5 (beta), Tailwind CSS, shadcn/ui, Vitest, React Testing Library.

**Spec:** `docs/superpowers/specs/2026-04-07-plataforma-correcciones-design.md`

---

## Estructura de Archivos

```
correcciones/
├── prisma/
│   ├── schema.prisma           # Todos los modelos
│   └── seed.ts                 # Seed inicial (usuario admin)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Redirect a /login o /mi-semana
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx      # Navbar + sidebar + auth guard
│   │   │   ├── mi-semana/
│   │   │   │   └── page.tsx
│   │   │   ├── correccion/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── revision/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── historial/
│   │   │   │   └── page.tsx
│   │   │   └── admin/
│   │   │       ├── page.tsx
│   │   │       ├── usuarios/
│   │   │       │   └── page.tsx
│   │   │       ├── tps/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/
│   │   │       │       └── page.tsx
│   │   │       ├── alumnos/
│   │   │       │   └── page.tsx
│   │   │       ├── entregas/
│   │   │       │   └── page.tsx
│   │   │       ├── asignaciones/
│   │   │       │   └── page.tsx
│   │   │       └── revisores/
│   │   │           └── page.tsx
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts
│   │       ├── usuarios/
│   │       │   ├── route.ts
│   │       │   └── [id]/route.ts
│   │       ├── tps/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── rubrica/route.ts
│   │       ├── rubricas/
│   │       │   └── [id]/
│   │       │       └── items/route.ts
│   │       ├── alumnos/
│   │       │   ├── route.ts
│   │       │   └── importar/route.ts
│   │       ├── entregas/
│   │       │   ├── route.ts
│   │       │   └── importar/route.ts
│   │       ├── asignaciones/
│   │       │   └── route.ts
│   │       ├── correcciones/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       ├── aprobar/route.ts
│   │       │       ├── cambios/route.ts
│   │       │       └── reenviar/route.ts
│   │       ├── semanas-revision/
│   │       │   └── route.ts
│   │       ├── calibracion/
│   │       │   └── route.ts
│   │       ├── metricas/
│   │       │   └── route.ts
│   │       └── exportar/
│   │           └── notas/route.ts
│   ├── components/
│   │   ├── ui/                 # shadcn/ui (auto-generados)
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── BadgeNotificaciones.tsx
│   │   ├── correcciones/
│   │   │   ├── FormularioCorreccion.tsx
│   │   │   ├── ItemRubricaForm.tsx
│   │   │   ├── PanelCalibracion.tsx
│   │   │   ├── TextoMarkdown.tsx
│   │   │   └── EstadoBadge.tsx
│   │   ├── revision/
│   │   │   ├── TablaRevision.tsx
│   │   │   └── PanelComparacion.tsx
│   │   ├── admin/
│   │   │   ├── TablaEntidades.tsx
│   │   │   ├── FormularioTP.tsx
│   │   │   ├── FormularioRubrica.tsx
│   │   │   ├── TablaAsignaciones.tsx
│   │   │   └── ImportarCSV.tsx
│   │   └── shared/
│   │       ├── ConfirmDialog.tsx
│   │       └── LoadingSpinner.tsx
│   ├── lib/
│   │   ├── prisma.ts           # Singleton Prisma client
│   │   ├── auth.ts             # NextAuth config
│   │   ├── calculos.ts         # Lógica de cálculo de nota final
│   │   ├── markdown.ts         # Generación de texto Markdown para GitLab
│   │   ├── calibracion.ts      # Lógica de calibración y umbral
│   │   └── permisos.ts         # Helpers de verificación de roles
│   └── types/
│       └── index.ts            # Tipos TypeScript compartidos
├── tests/
│   ├── lib/
│   │   ├── calculos.test.ts
│   │   ├── markdown.test.ts
│   │   └── calibracion.test.ts
│   └── setup.ts
├── package.json
├── next.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## ═══════════════════════════════════════
## FASE 1 — CORE (Tareas 1–14)
## ═══════════════════════════════════════

---

### Tarea 1: Inicialización del proyecto

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.env.example`

- [ ] **Paso 1.1: Crear el proyecto Next.js**

```bash
cd /home/alejo/Proyectos/correcciones
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

Cuando pregunte, aceptar los defaults. Si ya existe `package.json`, responder `Yes` para continuar.

- [ ] **Paso 1.2: Instalar dependencias de producción**

```bash
npm install prisma @prisma/client next-auth@beta bcryptjs
npm install @auth/prisma-adapter
```

- [ ] **Paso 1.3: Instalar dependencias de desarrollo**

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/bcryptjs
```

- [ ] **Paso 1.4: Inicializar Prisma**

```bash
npx prisma init --datasource-provider postgresql
```

Esto crea `prisma/schema.prisma` y agrega `DATABASE_URL` en `.env`.

- [ ] **Paso 1.5: Instalar shadcn/ui**

```bash
npx shadcn@latest init
```

Responder:
- Style: Default
- Base color: Slate
- CSS variables: Yes

Luego instalar componentes base:

```bash
npx shadcn@latest add button input label form table badge dialog select textarea card tabs toast
```

- [ ] **Paso 1.6: Configurar Vitest**

Crear `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

Crear `tests/setup.ts`:

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Paso 1.7: Configurar scripts en package.json**

Editar `package.json` para agregar:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest",
    "test:run": "vitest run",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:seed": "ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts",
    "db:studio": "prisma studio"
  }
}
```

- [ ] **Paso 1.8: Crear `.env.example`**

```bash
# .env.example
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/correcciones"
AUTH_SECRET="tu-secreto-seguro-aqui-generado-con-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

- [ ] **Paso 1.9: Asegurarse que `.env` está en `.gitignore`**

```bash
echo ".env" >> .gitignore
```

- [ ] **Paso 1.10: Commit inicial**

```bash
git init
git add -A
git commit -m "feat: inicialización del proyecto Next.js con Prisma y shadcn/ui"
```

---

### Tarea 2: Esquema de base de datos (Prisma)

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Paso 2.1: Escribir el schema completo**

Reemplazar el contenido de `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Usuario {
  id           String   @id @default(cuid())
  nombre       String
  email        String   @unique
  passwordHash String   @map("password_hash")
  rol          RolUsuario @default(DOCENTE)
  activo       Boolean  @default(true)
  creadoEn     DateTime @default(now()) @map("creado_en")

  asignaciones      Asignacion[]
  correccionesAprobadas Correccion[] @relation("AprobadaPor")
  semanasRevisor    SemanaRevision[]

  @@map("usuarios")
}

enum RolUsuario {
  DOCENTE
  ADMIN
}

model TP {
  id             String          @id @default(cuid())
  titulo         String
  descripcion    String?
  semana         DateTime        @db.Date
  tipoEvaluacion TipoEvaluacion  @map("tipo_evaluacion")
  notaMaxima     Decimal?        @map("nota_maxima") @db.Decimal(5, 2)
  rubricaId      String?         @map("rubrica_id")
  activo         Boolean         @default(true)
  creadoEn       DateTime        @default(now()) @map("creado_en")

  rubrica  Rubrica?  @relation(fields: [rubricaId], references: [id])
  entregas Entrega[]

  @@map("tps")
}

enum TipoEvaluacion {
  NUMERICA
  CUALITATIVA
  MIXTA
}

model Rubrica {
  id          String   @id @default(cuid())
  nombre      String
  descripcion String?
  creadaEn    DateTime @default(now()) @map("creada_en")

  items ItemRubrica[]
  tps   TP[]

  @@map("rubricas")
}

model ItemRubrica {
  id                  String   @id @default(cuid())
  rubricaId           String   @map("rubrica_id")
  titulo              String
  descripcion         String?
  tipo                TipoItem
  peso                Decimal  @db.Decimal(4, 3)
  opcionesCualitativas String[] @map("opciones_cualitativas")
  puntajeMaximo       Decimal? @map("puntaje_maximo") @db.Decimal(5, 2)
  orden               Int      @default(0)

  rubrica          Rubrica          @relation(fields: [rubricaId], references: [id], onDelete: Cascade)
  itemsCorreccion  ItemCorreccion[]

  @@map("items_rubrica")
}

enum TipoItem {
  NUMERICO
  CUALITATIVO
}

model Alumno {
  id       String  @id @default(cuid())
  nombre   String
  legajo   String  @unique
  email    String?
  activo   Boolean @default(true)

  entregas Entrega[]

  @@map("alumnos")
}

model Entrega {
  id           String         @id @default(cuid())
  alumnoId     String         @map("alumno_id")
  tpId         String         @map("tp_id")
  urlMr        String         @map("url_mr")
  fechaEntrega DateTime       @default(now()) @map("fecha_entrega")
  estado       EstadoEntrega  @default(PENDIENTE)
  notasInternas String?       @map("notas_internas")

  alumno      Alumno       @relation(fields: [alumnoId], references: [id])
  tp          TP           @relation(fields: [tpId], references: [id])
  asignaciones Asignacion[]

  @@map("entregas")
}

enum EstadoEntrega {
  PENDIENTE
  EN_CORRECCION
  CORREGIDA
  APROBADA
}

model Asignacion {
  id          String   @id @default(cuid())
  entregaId   String   @map("entrega_id")
  docenteId   String   @map("docente_id")
  semana      DateTime @db.Date
  asignadoEn  DateTime @default(now()) @map("asignado_en")
  archivada   Boolean  @default(false)

  entrega     Entrega    @relation(fields: [entregaId], references: [id])
  docente     Usuario    @relation(fields: [docenteId], references: [id])
  correcciones Correccion[]

  @@unique([entregaId, semana, archivada])
  @@map("asignaciones")
}

model Correccion {
  id               String           @id @default(cuid())
  asignacionId     String           @map("asignacion_id")
  estado           EstadoCorreccion @default(BORRADOR)
  comentarioGeneral String?         @map("comentario_general")
  notaFinal        Decimal?         @map("nota_final") @db.Decimal(5, 2)
  aprobadaPorId    String?          @map("aprobada_por")
  aprobadaEn       DateTime?        @map("aprobada_en")
  comentarioRevisor String?         @map("comentario_revisor")
  creadaEn         DateTime         @default(now()) @map("creada_en")
  actualizadaEn    DateTime         @updatedAt @map("actualizada_en")

  asignacion  Asignacion       @relation(fields: [asignacionId], references: [id])
  aprobadaPor Usuario?         @relation("AprobadaPor", fields: [aprobadaPorId], references: [id])
  items       ItemCorreccion[]
  auditLog    AuditLog[]

  @@map("correcciones")
}

enum EstadoCorreccion {
  BORRADOR
  PENDIENTE_REVISION
  APROBADA
  REQUIERE_CAMBIOS
}

model ItemCorreccion {
  id              String  @id @default(cuid())
  correccionId    String  @map("correccion_id")
  itemRubricaId   String  @map("item_rubrica_id")
  puntaje         Decimal? @db.Decimal(5, 2)
  valorCualitativo String? @map("valor_cualitativo")
  comentario      String?

  correccion  Correccion  @relation(fields: [correccionId], references: [id], onDelete: Cascade)
  itemRubrica ItemRubrica @relation(fields: [itemRubricaId], references: [id])

  @@map("items_correccion")
}

model SemanaRevision {
  id          String   @id @default(cuid())
  semana      DateTime @db.Date @unique
  revisorId   String   @map("revisor_id")
  asignadoEn  DateTime @default(now()) @map("asignado_en")

  revisor Usuario @relation(fields: [revisorId], references: [id])

  @@map("semanas_revision")
}

model AuditLog {
  id           String   @id @default(cuid())
  correccionId String   @map("correccion_id")
  accion       String
  detalle      String?
  usuarioId    String?  @map("usuario_id")
  creadoEn     DateTime @default(now()) @map("creado_en")

  correccion Correccion @relation(fields: [correccionId], references: [id], onDelete: Cascade)

  @@map("audit_log")
}
```

- [ ] **Paso 2.2: Crear la base de datos y aplicar el schema**

```bash
# Asegurarse de tener PostgreSQL corriendo y DATABASE_URL configurado en .env
npx prisma migrate dev --name init
```

Salida esperada: `Your database is now in sync with your schema.`

- [ ] **Paso 2.3: Crear seed con usuario admin inicial**

Crear `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10)

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@plataforma.edu' },
    update: {},
    create: {
      nombre: 'Administrador',
      email: 'admin@plataforma.edu',
      passwordHash,
      rol: 'ADMIN',
    },
  })

  console.log(`Admin creado: ${admin.email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

Agregar en `package.json`:

```json
{
  "prisma": {
    "seed": "ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts"
  }
}
```

- [ ] **Paso 2.4: Ejecutar seed**

```bash
npx prisma db seed
```

Salida esperada: `Admin creado: admin@plataforma.edu`

- [ ] **Paso 2.5: Commit**

```bash
git add prisma/
git commit -m "feat: schema Prisma completo con todas las entidades y seed inicial"
```

---

### Tarea 3: Configuración de autenticación (NextAuth.js)

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/lib/prisma.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/middleware.ts`

- [ ] **Paso 3.1: Crear cliente Prisma singleton**

Crear `src/lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Paso 3.2: Crear configuración de NextAuth**

Crear `src/lib/auth.ts`:

```typescript
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const usuario = await prisma.usuario.findUnique({
          where: { email: credentials.email as string },
        })

        if (!usuario || !usuario.activo) return null

        const passwordValida = await bcrypt.compare(
          credentials.password as string,
          usuario.passwordHash
        )

        if (!passwordValida) return null

        return {
          id: usuario.id,
          name: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.rol = (user as { rol: string }).rol
      }
      return token
    },
    session({ session, token }) {
      session.user.id = token.id as string
      session.user.rol = token.rol as string
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
})
```

- [ ] **Paso 3.3: Extender tipos de NextAuth**

Crear `src/types/index.ts`:

```typescript
import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      rol: string
    }
  }
}
```

- [ ] **Paso 3.4: Crear ruta de autenticación**

Crear `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from '@/lib/auth'

export const { GET, POST } = handlers
```

- [ ] **Paso 3.5: Crear página de login**

Crear `src/app/(auth)/login/page.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)

    const result = await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirect: false,
    })

    if (result?.error) {
      setError('Email o contraseña incorrectos')
      setLoading(false)
      return
    }

    router.push('/mi-semana')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Plataforma de Correcciones</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="docente@universidad.edu"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                className="mt-1"
              />
            </div>
            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Paso 3.6: Crear middleware de protección de rutas**

Crear `src/middleware.ts`:

```typescript
import { auth } from '@/lib/auth'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isLoginPage = req.nextUrl.pathname === '/login'

  if (!isLoggedIn && !isLoginPage) {
    return Response.redirect(new URL('/login', req.url))
  }

  if (isLoggedIn && isLoginPage) {
    return Response.redirect(new URL('/mi-semana', req.url))
  }
})

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
}
```

- [ ] **Paso 3.7: Crear layout del dashboard**

Crear `src/app/(dashboard)/layout.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar usuario={session.user} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
```

Crear `src/components/layout/Navbar.tsx`:

```typescript
'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'

interface Props {
  usuario: { name: string; email: string; rol: string }
}

export function Navbar({ usuario }: Props) {
  const esAdmin = usuario.rol === 'ADMIN'

  return (
    <nav className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-900">Correcciones</span>
          <Link href="/mi-semana" className="text-sm text-slate-600 hover:text-slate-900">
            Mi semana
          </Link>
          <Link href="/revision" className="text-sm text-slate-600 hover:text-slate-900">
            Revisión
          </Link>
          <Link href="/historial" className="text-sm text-slate-600 hover:text-slate-900">
            Historial
          </Link>
          {esAdmin && (
            <Link href="/admin" className="text-sm text-slate-600 hover:text-slate-900">
              Admin
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">{usuario.name}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            Salir
          </Button>
        </div>
      </div>
    </nav>
  )
}
```

- [ ] **Paso 3.8: Configurar AUTH_SECRET en .env**

```bash
echo "AUTH_SECRET=$(openssl rand -base64 32)" >> .env
```

- [ ] **Paso 3.9: Verificar que la app levanta**

```bash
npm run dev
```

Navegar a `http://localhost:3000` → debe redirigir a `/login`. Intentar login con `admin@plataforma.edu` / `admin123` → debe redirigir a `/mi-semana`.

- [ ] **Paso 3.10: Commit**

```bash
git add src/ 
git commit -m "feat: autenticación con NextAuth credentials provider y middleware de protección"
```

---

### Tarea 4: Helper de permisos

**Files:**
- Create: `src/lib/permisos.ts`

- [ ] **Paso 4.1: Escribir test de permisos**

Crear `tests/lib/permisos.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { esAdmin, esRevisorDeSemana, puedeVerCorreccion } from '@/lib/permisos'

describe('esAdmin', () => {
  it('retorna true para rol ADMIN', () => {
    expect(esAdmin({ id: '1', rol: 'ADMIN' })).toBe(true)
  })

  it('retorna false para rol DOCENTE', () => {
    expect(esAdmin({ id: '1', rol: 'DOCENTE' })).toBe(false)
  })
})

describe('puedeVerCorreccion', () => {
  const correccionAprobada = {
    estado: 'APROBADA' as const,
    asignacion: { docenteId: 'doc-1' },
  }

  const correccionBorrador = {
    estado: 'BORRADOR' as const,
    asignacion: { docenteId: 'doc-1' },
  }

  it('admin puede ver cualquier corrección', () => {
    expect(puedeVerCorreccion({ id: 'admin', rol: 'ADMIN' }, correccionBorrador)).toBe(true)
  })

  it('docente puede ver su propia corrección en borrador', () => {
    expect(puedeVerCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, correccionBorrador)).toBe(true)
  })

  it('otro docente no puede ver corrección en borrador ajena', () => {
    expect(puedeVerCorreccion({ id: 'doc-2', rol: 'DOCENTE' }, correccionBorrador)).toBe(false)
  })

  it('docente puede ver corrección aprobada de otro', () => {
    expect(puedeVerCorreccion({ id: 'doc-2', rol: 'DOCENTE' }, correccionAprobada)).toBe(true)
  })
})
```

- [ ] **Paso 4.2: Ejecutar test y verificar que falla**

```bash
npm run test:run -- tests/lib/permisos.test.ts
```

Esperado: FAIL con `Cannot find module '@/lib/permisos'`

- [ ] **Paso 4.3: Implementar helpers de permisos**

Crear `src/lib/permisos.ts`:

```typescript
type UsuarioSesion = { id: string; rol: string }

type CorreccionConAsignacion = {
  estado: 'BORRADOR' | 'PENDIENTE_REVISION' | 'APROBADA' | 'REQUIERE_CAMBIOS'
  asignacion: { docenteId: string }
}

export function esAdmin(usuario: UsuarioSesion): boolean {
  return usuario.rol === 'ADMIN'
}

export function esRevisorDeSemana(
  usuario: UsuarioSesion,
  revisorId: string | null
): boolean {
  return usuario.id === revisorId
}

export function puedeVerCorreccion(
  usuario: UsuarioSesion,
  correccion: CorreccionConAsignacion
): boolean {
  if (esAdmin(usuario)) return true
  if (correccion.estado === 'APROBADA') return true
  return correccion.asignacion.docenteId === usuario.id
}

export function puedeEditarCorreccion(
  usuario: UsuarioSesion,
  correccion: CorreccionConAsignacion
): boolean {
  if (esAdmin(usuario)) return true
  if (correccion.asignacion.docenteId !== usuario.id) return false
  return (
    correccion.estado === 'BORRADOR' || correccion.estado === 'REQUIERE_CAMBIOS'
  )
}
```

- [ ] **Paso 4.4: Ejecutar tests y verificar que pasan**

```bash
npm run test:run -- tests/lib/permisos.test.ts
```

Esperado: PASS (4 tests).

- [ ] **Paso 4.5: Commit**

```bash
git add src/lib/permisos.ts tests/lib/permisos.test.ts
git commit -m "feat: helpers de permisos con tests"
```

---

### Tarea 5: Lógica de cálculo de nota final

**Files:**
- Create: `src/lib/calculos.ts`
- Create: `tests/lib/calculos.test.ts`

- [ ] **Paso 5.1: Escribir tests de cálculo**

Crear `tests/lib/calculos.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { calcularNotaFinal } from '@/lib/calculos'

describe('calcularNotaFinal', () => {
  it('retorna null para TP cualitativo', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'CUALITATIVA',
      notaMaxima: null,
      items: [],
    })
    expect(resultado).toBeNull()
  })

  it('calcula nota para TP numérico con un ítem', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'NUMERICA',
      notaMaxima: 10,
      items: [
        {
          tipo: 'NUMERICO',
          peso: 1,
          puntaje: 8,
          puntajeMaximo: 10,
        },
      ],
    })
    // (8/10 * 1) * 10 = 8
    expect(resultado).toBe(8)
  })

  it('calcula nota para TP numérico con múltiples ítems', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'NUMERICA',
      notaMaxima: 10,
      items: [
        { tipo: 'NUMERICO', peso: 0.6, puntaje: 9, puntajeMaximo: 10 },
        { tipo: 'NUMERICO', peso: 0.4, puntaje: 5, puntajeMaximo: 10 },
      ],
    })
    // (9/10 * 0.6 + 5/10 * 0.4) * 10 = (0.54 + 0.2) * 10 = 7.4
    expect(resultado).toBeCloseTo(7.4, 1)
  })

  it('para TP mixto solo calcula ítems numéricos', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'MIXTA',
      notaMaxima: 10,
      items: [
        { tipo: 'NUMERICO', peso: 0.7, puntaje: 8, puntajeMaximo: 10 },
        { tipo: 'CUALITATIVO', peso: 0.3, puntaje: null, puntajeMaximo: null },
      ],
    })
    // Solo ítems numéricos: (8/10 * 0.7) * 10 = 5.6
    // Nota: el peso de los ítems numéricos no suma 1, se normaliza sobre los numéricos
    // En este caso: suma pesos numéricos = 0.7, entonces (8/10) * (0.7/0.7) * 10 = 8
    // Ver spec: "se calcula la nota numérica de los ítems numéricos"
    // Interpretamos: nota_parcial = Σ(puntaje/max * peso) / Σ(pesos_numericos) * notaMaxima
    expect(resultado).toBeCloseTo(8, 1)
  })

  it('retorna null si no hay ítems numéricos evaluados', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'NUMERICA',
      notaMaxima: 10,
      items: [],
    })
    expect(resultado).toBeNull()
  })

  it('retorna null si algún ítem numérico no tiene puntaje', () => {
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'NUMERICA',
      notaMaxima: 10,
      items: [
        { tipo: 'NUMERICO', peso: 1, puntaje: null, puntajeMaximo: 10 },
      ],
    })
    expect(resultado).toBeNull()
  })
})
```

- [ ] **Paso 5.2: Ejecutar test para verificar que falla**

```bash
npm run test:run -- tests/lib/calculos.test.ts
```

Esperado: FAIL.

- [ ] **Paso 5.3: Implementar función de cálculo**

Crear `src/lib/calculos.ts`:

```typescript
type ItemCalculo = {
  tipo: 'NUMERICO' | 'CUALITATIVO'
  peso: number
  puntaje: number | null
  puntajeMaximo: number | null
}

type EntradaCalculo = {
  tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
  notaMaxima: number | null
  items: ItemCalculo[]
}

/**
 * Calcula la nota final según el tipo de evaluación.
 * - CUALITATIVA: siempre retorna null (no hay nota numérica)
 * - NUMERICA: Σ(puntaje/max * peso) * notaMaxima usando todos los ítems
 * - MIXTA: igual que NUMERICA pero solo con ítems NUMERICO,
 *   normalizando los pesos sobre la suma de pesos numéricos
 * Retorna null si falta algún puntaje requerido.
 */
export function calcularNotaFinal(entrada: EntradaCalculo): number | null {
  if (entrada.tipoEvaluacion === 'CUALITATIVA') return null
  if (!entrada.notaMaxima) return null

  const itemsNumericos = entrada.items.filter((i) => i.tipo === 'NUMERICO')
  if (itemsNumericos.length === 0) return null

  const todosTienenPuntaje = itemsNumericos.every(
    (i) => i.puntaje !== null && i.puntajeMaximo !== null && i.puntajeMaximo > 0
  )
  if (!todosTienenPuntaje) return null

  const sumaPesos = itemsNumericos.reduce((acc, i) => acc + i.peso, 0)
  if (sumaPesos === 0) return null

  const sumaPonderada = itemsNumericos.reduce((acc, i) => {
    const fraccion = (i.puntaje! / i.puntajeMaximo!) * (i.peso / sumaPesos)
    return acc + fraccion
  }, 0)

  return Math.round(sumaPonderada * entrada.notaMaxima * 100) / 100
}
```

- [ ] **Paso 5.4: Ejecutar tests y verificar que pasan**

```bash
npm run test:run -- tests/lib/calculos.test.ts
```

Esperado: PASS (6 tests).

- [ ] **Paso 5.5: Commit**

```bash
git add src/lib/calculos.ts tests/lib/calculos.test.ts
git commit -m "feat: lógica de cálculo de nota final con tests (numérica, cualitativa, mixta)"
```

---

### Tarea 6: Generación de texto Markdown para GitLab

**Files:**
- Create: `src/lib/markdown.ts`
- Create: `tests/lib/markdown.test.ts`

- [ ] **Paso 6.1: Escribir tests de generación Markdown**

Crear `tests/lib/markdown.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { generarTextoMarkdown } from '@/lib/markdown'

const correccionEjemplo = {
  tp: { titulo: 'TP3 - Manejo de excepciones', tipoEvaluacion: 'NUMERICA' as const },
  alumno: { nombre: 'María García', legajo: '12345' },
  correccion: {
    comentarioGeneral: 'Buen trabajo en general, faltó manejo de casos borde.',
    notaFinal: 8.5,
    items: [
      {
        itemRubrica: { titulo: 'Manejo de errores', tipo: 'NUMERICO' as const },
        puntaje: 9,
        puntajeMaximo: 10,
        comentario: 'Muy bien implementado.',
      },
      {
        itemRubrica: { titulo: 'Casos borde', tipo: 'NUMERICO' as const },
        puntaje: 7,
        puntajeMaximo: 10,
        comentario: 'Faltaron algunos casos.',
      },
    ],
  },
}

describe('generarTextoMarkdown', () => {
  it('incluye el título del TP', () => {
    const texto = generarTextoMarkdown(correccionEjemplo)
    expect(texto).toContain('TP3 - Manejo de excepciones')
  })

  it('incluye nombre y legajo del alumno', () => {
    const texto = generarTextoMarkdown(correccionEjemplo)
    expect(texto).toContain('María García')
    expect(texto).toContain('12345')
  })

  it('incluye los ítems evaluados con puntaje', () => {
    const texto = generarTextoMarkdown(correccionEjemplo)
    expect(texto).toContain('Manejo de errores')
    expect(texto).toContain('9/10')
    expect(texto).toContain('Casos borde')
    expect(texto).toContain('7/10')
  })

  it('incluye el comentario general', () => {
    const texto = generarTextoMarkdown(correccionEjemplo)
    expect(texto).toContain('Buen trabajo en general')
  })

  it('incluye la nota final', () => {
    const texto = generarTextoMarkdown(correccionEjemplo)
    expect(texto).toContain('8.5')
  })
})
```

- [ ] **Paso 6.2: Ejecutar test para verificar que falla**

```bash
npm run test:run -- tests/lib/markdown.test.ts
```

Esperado: FAIL.

- [ ] **Paso 6.3: Implementar generador Markdown**

Crear `src/lib/markdown.ts`:

```typescript
type ItemMarkdown = {
  itemRubrica: { titulo: string; tipo: 'NUMERICO' | 'CUALITATIVO' }
  puntaje: number | null
  puntajeMaximo: number | null
  comentario: string | null
}

type EntradaMarkdown = {
  tp: { titulo: string; tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA' }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaFinal: number | null
    items: ItemMarkdown[]
  }
}

export function generarTextoMarkdown(entrada: EntradaMarkdown): string {
  const { tp, alumno, correccion } = entrada
  const lineas: string[] = []

  lineas.push(`## Corrección: ${tp.titulo}`)
  lineas.push(`**Alumno:** ${alumno.nombre} (Legajo: ${alumno.legajo})`)
  lineas.push('')
  lineas.push('### Evaluación por ítem')
  lineas.push('')

  for (const item of correccion.items) {
    const titulo = item.itemRubrica.titulo

    if (item.itemRubrica.tipo === 'NUMERICO') {
      const puntaje =
        item.puntaje !== null && item.puntajeMaximo !== null
          ? `${item.puntaje}/${item.puntajeMaximo}`
          : 'Sin evaluar'
      lineas.push(`**${titulo}:** ${puntaje}`)
    } else {
      const valor = item.puntaje !== null ? String(item.puntaje) : 'Sin evaluar'
      lineas.push(`**${titulo}:** ${valor}`)
    }

    if (item.comentario) {
      lineas.push(`> ${item.comentario}`)
    }
    lineas.push('')
  }

  if (correccion.comentarioGeneral) {
    lineas.push('### Comentario general')
    lineas.push('')
    lineas.push(correccion.comentarioGeneral)
    lineas.push('')
  }

  if (correccion.notaFinal !== null) {
    lineas.push(`**Nota final: ${correccion.notaFinal}**`)
  }

  return lineas.join('\n')
}
```

- [ ] **Paso 6.4: Ejecutar tests y verificar que pasan**

```bash
npm run test:run -- tests/lib/markdown.test.ts
```

Esperado: PASS (5 tests).

- [ ] **Paso 6.5: Commit**

```bash
git add src/lib/markdown.ts tests/lib/markdown.test.ts
git commit -m "feat: generación de texto Markdown para GitLab con tests"
```

---

### Tarea 7: API — Usuarios y TPs (Admin)

**Files:**
- Create: `src/app/api/usuarios/route.ts`
- Create: `src/app/api/usuarios/[id]/route.ts`
- Create: `src/app/api/tps/route.ts`
- Create: `src/app/api/tps/[id]/route.ts`
- Create: `src/app/api/rubricas/[id]/items/route.ts`

- [ ] **Paso 7.1: Crear ruta de usuarios (GET + POST)**

Crear `src/app/api/usuarios/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const usuarios = await prisma.usuario.findMany({
    select: {
      id: true, nombre: true, email: true, rol: true, activo: true, creadoEn: true,
    },
    orderBy: { nombre: 'asc' },
  })

  return NextResponse.json(usuarios)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { nombre, email, password, rol } = body

  if (!nombre || !email || !password) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const existe = await prisma.usuario.findUnique({ where: { email } })
  if (existe) {
    return NextResponse.json({ error: 'El email ya está registrado' }, { status: 409 })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const usuario = await prisma.usuario.create({
    data: { nombre, email, passwordHash, rol: rol ?? 'DOCENTE' },
    select: { id: true, nombre: true, email: true, rol: true, activo: true, creadoEn: true },
  })

  return NextResponse.json(usuario, { status: 201 })
}
```

Crear `src/app/api/usuarios/[id]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { nombre, rol, activo } = body

  const usuario = await prisma.usuario.update({
    where: { id: params.id },
    data: { nombre, rol, activo },
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
  })

  return NextResponse.json(usuario)
}
```

- [ ] **Paso 7.2: Crear ruta de TPs (GET + POST)**

Crear `src/app/api/tps/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const tps = await prisma.tP.findMany({
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
    orderBy: { semana: 'desc' },
  })

  return NextResponse.json(tps)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, semana, tipoEvaluacion, notaMaxima } = body

  if (!titulo || !semana || !tipoEvaluacion) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  // Crear rúbrica vacía junto con el TP
  const tp = await prisma.tP.create({
    data: {
      titulo,
      descripcion,
      semana: new Date(semana),
      tipoEvaluacion,
      notaMaxima: notaMaxima ? Number(notaMaxima) : null,
      rubrica: {
        create: { nombre: `Rúbrica de ${titulo}` },
      },
    },
    include: { rubrica: true },
  })

  return NextResponse.json(tp, { status: 201 })
}
```

Crear `src/app/api/tps/[id]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const tp = await prisma.tP.findUnique({
    where: { id: params.id },
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
  })

  if (!tp) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(tp)
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, semana, tipoEvaluacion, notaMaxima, activo } = body

  const tp = await prisma.tP.update({
    where: { id: params.id },
    data: {
      titulo, descripcion,
      semana: semana ? new Date(semana) : undefined,
      tipoEvaluacion, notaMaxima: notaMaxima ? Number(notaMaxima) : null, activo,
    },
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
  })

  return NextResponse.json(tp)
}
```

- [ ] **Paso 7.3: Crear ruta de ítems de rúbrica**

Crear `src/app/api/rubricas/[id]/items/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, tipo, peso, opcionesCualitativas, puntajeMaximo, orden } = body

  const item = await prisma.itemRubrica.create({
    data: {
      rubricaId: params.id,
      titulo,
      descripcion,
      tipo,
      peso: Number(peso),
      opcionesCualitativas: opcionesCualitativas ?? [],
      puntajeMaximo: puntajeMaximo ? Number(puntajeMaximo) : null,
      orden: orden ?? 0,
    },
  })

  return NextResponse.json(item, { status: 201 })
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  // Reemplazar todos los ítems de la rúbrica (para reorden masivo)
  const body = await request.json()
  const { items } = body as { items: Array<{
    id?: string; titulo: string; descripcion?: string; tipo: string;
    peso: number; opcionesCualitativas: string[]; puntajeMaximo?: number; orden: number;
  }> }

  await prisma.$transaction([
    prisma.itemRubrica.deleteMany({ where: { rubricaId: params.id } }),
    prisma.itemRubrica.createMany({
      data: items.map((item) => ({
        rubricaId: params.id,
        titulo: item.titulo,
        descripcion: item.descripcion,
        tipo: item.tipo as 'NUMERICO' | 'CUALITATIVO',
        peso: item.peso,
        opcionesCualitativas: item.opcionesCualitativas,
        puntajeMaximo: item.puntajeMaximo ?? null,
        orden: item.orden,
      })),
    }),
  ])

  const rubrica = await prisma.rubrica.findUnique({
    where: { id: params.id },
    include: { items: { orderBy: { orden: 'asc' } } },
  })

  return NextResponse.json(rubrica)
}
```

- [ ] **Paso 7.4: Verificar rutas con curl**

```bash
# Iniciar el servidor en otra terminal: npm run dev
# Obtener token de sesión accediendo a la app y copiando la cookie, o usar la siguiente prueba manual:
curl -s http://localhost:3000/api/tps | head -c 200
```

Esperado: redirect o `{"error":"No autorizado"}` (sin sesión). Con sesión desde el navegador: array de TPs.

- [ ] **Paso 7.5: Commit**

```bash
git add src/app/api/
git commit -m "feat: API routes para usuarios, TPs y rúbricas (admin)"
```

---

### Tarea 8: API — Alumnos, Entregas y Asignaciones

**Files:**
- Create: `src/app/api/alumnos/route.ts`
- Create: `src/app/api/entregas/route.ts`
- Create: `src/app/api/asignaciones/route.ts`
- Create: `src/app/api/semanas-revision/route.ts`

- [ ] **Paso 8.1: Crear ruta de alumnos**

Crear `src/app/api/alumnos/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const alumnos = await prisma.alumno.findMany({
    where: { activo: true },
    orderBy: { nombre: 'asc' },
  })

  return NextResponse.json(alumnos)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { nombre, legajo, email } = body

  if (!nombre || !legajo) {
    return NextResponse.json({ error: 'Nombre y legajo son requeridos' }, { status: 400 })
  }

  const existe = await prisma.alumno.findUnique({ where: { legajo } })
  if (existe) {
    return NextResponse.json({ error: 'El legajo ya existe' }, { status: 409 })
  }

  const alumno = await prisma.alumno.create({ data: { nombre, legajo, email } })
  return NextResponse.json(alumno, { status: 201 })
}
```

- [ ] **Paso 8.2: Crear ruta de entregas**

Crear `src/app/api/entregas/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')
  const docenteId = searchParams.get('docenteId') ?? session.user.id

  const entregas = await prisma.entrega.findMany({
    where: {
      asignaciones: {
        some: {
          docenteId: session.user.rol === 'ADMIN' ? docenteId : session.user.id,
          archivada: false,
          ...(semana ? { semana: new Date(semana) } : {}),
        },
      },
    },
    include: {
      alumno: true,
      tp: true,
      asignaciones: {
        where: {
          archivada: false,
          ...(semana ? { semana: new Date(semana) } : {}),
        },
        include: {
          correcciones: {
            orderBy: { creadaEn: 'desc' },
            take: 1,
          },
        },
      },
    },
    orderBy: { fechaEntrega: 'desc' },
  })

  return NextResponse.json(entregas)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { alumnoId, tpId, urlMr } = body

  if (!alumnoId || !tpId || !urlMr) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const entrega = await prisma.entrega.create({
    data: { alumnoId, tpId, urlMr },
    include: { alumno: true, tp: true },
  })

  return NextResponse.json(entrega, { status: 201 })
}
```

- [ ] **Paso 8.3: Crear ruta de asignaciones**

Crear `src/app/api/asignaciones/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { entregaId, docenteId, semana } = body

  if (!entregaId || !docenteId || !semana) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const semanaDate = new Date(semana)

  // Archivar asignación anterior de la misma entrega en la misma semana (si existe)
  await prisma.asignacion.updateMany({
    where: { entregaId, semana: semanaDate, archivada: false },
    data: { archivada: true },
  })

  const asignacion = await prisma.asignacion.create({
    data: { entregaId, docenteId, semana: semanaDate },
    include: { entrega: { include: { alumno: true, tp: true } }, docente: true },
  })

  return NextResponse.json(asignacion, { status: 201 })
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')

  const asignaciones = await prisma.asignacion.findMany({
    where: {
      archivada: false,
      ...(semana ? { semana: new Date(semana) } : {}),
    },
    include: {
      entrega: { include: { alumno: true, tp: true } },
      docente: { select: { id: true, nombre: true } },
    },
    orderBy: { asignadoEn: 'desc' },
  })

  return NextResponse.json(asignaciones)
}
```

- [ ] **Paso 8.4: Crear ruta de semanas de revisión**

Crear `src/app/api/semanas-revision/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')

  if (semana) {
    const semanaRevision = await prisma.semanaRevision.findUnique({
      where: { semana: new Date(semana) },
      include: { revisor: { select: { id: true, nombre: true } } },
    })
    return NextResponse.json(semanaRevision)
  }

  const semanas = await prisma.semanaRevision.findMany({
    include: { revisor: { select: { id: true, nombre: true } } },
    orderBy: { semana: 'desc' },
  })
  return NextResponse.json(semanas)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { semana, revisorId } = body

  const semanaRevision = await prisma.semanaRevision.upsert({
    where: { semana: new Date(semana) },
    update: { revisorId },
    create: { semana: new Date(semana), revisorId },
    include: { revisor: { select: { id: true, nombre: true } } },
  })

  return NextResponse.json(semanaRevision, { status: 201 })
}
```

- [ ] **Paso 8.5: Commit**

```bash
git add src/app/api/
git commit -m "feat: API routes para alumnos, entregas, asignaciones y semanas de revisión"
```

---

### Tarea 9: API — Correcciones (CRUD + estados)

**Files:**
- Create: `src/app/api/correcciones/route.ts`
- Create: `src/app/api/correcciones/[id]/route.ts`
- Create: `src/app/api/correcciones/[id]/aprobar/route.ts`
- Create: `src/app/api/correcciones/[id]/cambios/route.ts`
- Create: `src/app/api/correcciones/[id]/reenviar/route.ts`

- [ ] **Paso 9.1: Crear ruta principal de correcciones**

Crear `src/app/api/correcciones/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const estado = searchParams.get('estado')
  const semana = searchParams.get('semana')

  // El revisor y admin ven todas; el docente solo las propias o aprobadas
  const correcciones = await prisma.correccion.findMany({
    where: {
      ...(estado ? { estado: estado as 'BORRADOR' | 'PENDIENTE_REVISION' | 'APROBADA' | 'REQUIERE_CAMBIOS' } : {}),
      asignacion: {
        archivada: false,
        ...(semana ? { semana: new Date(semana) } : {}),
        ...(session.user.rol === 'DOCENTE'
          ? { docenteId: session.user.id }
          : {}),
      },
    },
    include: {
      asignacion: {
        include: {
          entrega: { include: { alumno: true, tp: true } },
          docente: { select: { id: true, nombre: true } },
        },
      },
      aprobadaPor: { select: { id: true, nombre: true } },
    },
    orderBy: { actualizadaEn: 'desc' },
  })

  return NextResponse.json(correcciones)
}
```

- [ ] **Paso 9.2: Crear ruta de corrección individual**

Crear `src/app/api/correcciones/[id]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calcularNotaFinal } from '@/lib/calculos'
import { puedeVerCorreccion, puedeEditarCorreccion } from '@/lib/permisos'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: { include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } } },
            },
          },
          docente: { select: { id: true, nombre: true } },
        },
      },
      items: { include: { itemRubrica: true } },
      aprobadaPor: { select: { id: true, nombre: true } },
      auditLog: { orderBy: { creadoEn: 'desc' } },
    },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (!puedeVerCorreccion(session.user, {
    estado: correccion.estado,
    asignacion: { docenteId: correccion.asignacion.docenteId },
  })) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  return NextResponse.json(correccion)
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccionExistente = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              tp: { include: { rubrica: { include: { items: true } } } },
            },
          },
        },
      },
    },
  })

  if (!correccionExistente) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (!puedeEditarCorreccion(session.user, {
    estado: correccionExistente.estado,
    asignacion: { docenteId: correccionExistente.asignacion.docenteId },
  })) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { comentarioGeneral, items, enviarARevision } = body

  // Calcular nota final
  const tp = correccionExistente.asignacion.entrega.tp
  const notaFinal = calcularNotaFinal({
    tipoEvaluacion: tp.tipoEvaluacion,
    notaMaxima: tp.notaMaxima ? Number(tp.notaMaxima) : null,
    items: (items ?? []).map((i: { tipo: string; peso: number; puntaje: number | null; puntajeMaximo: number | null }) => ({
      tipo: i.tipo,
      peso: i.peso,
      puntaje: i.puntaje,
      puntajeMaximo: i.puntajeMaximo,
    })),
  })

  const nuevoEstado = enviarARevision ? 'PENDIENTE_REVISION' : 'BORRADOR'

  const correccion = await prisma.$transaction(async (tx) => {
    // Eliminar ítems anteriores y recrear
    await tx.itemCorreccion.deleteMany({ where: { correccionId: params.id } })

    if (items?.length) {
      await tx.itemCorreccion.createMany({
        data: items.map((item: {
          itemRubricaId: string;
          puntaje?: number;
          valorCualitativo?: string;
          comentario?: string;
        }) => ({
          correccionId: params.id,
          itemRubricaId: item.itemRubricaId,
          puntaje: item.puntaje ?? null,
          valorCualitativo: item.valorCualitativo ?? null,
          comentario: item.comentario ?? null,
        })),
      })
    }

    const updated = await tx.correccion.update({
      where: { id: params.id },
      data: { comentarioGeneral, notaFinal, estado: nuevoEstado },
      include: { items: { include: { itemRubrica: true } } },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: nuevoEstado === 'PENDIENTE_REVISION' ? 'enviada_a_revision' : 'guardado_borrador',
        usuarioId: session.user.id,
      },
    })

    return updated
  })

  return NextResponse.json(correccion)
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  // Crear corrección para una asignación
  // params.id aquí es el id de la ASIGNACIÓN
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const asignacion = await prisma.asignacion.findUnique({
    where: { id: params.id },
  })

  if (!asignacion) return NextResponse.json({ error: 'Asignación no encontrada' }, { status: 404 })
  if (asignacion.docenteId !== session.user.id && session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const existente = await prisma.correccion.findFirst({
    where: { asignacionId: params.id },
  })
  if (existente) return NextResponse.json(existente)

  const correccion = await prisma.correccion.create({
    data: { asignacionId: params.id },
  })

  await prisma.auditLog.create({
    data: {
      correccionId: correccion.id,
      accion: 'creada',
      usuarioId: session.user.id,
    },
  })

  return NextResponse.json(correccion, { status: 201 })
}
```

- [ ] **Paso 9.3: Crear ruta de aprobación**

Crear `src/app/api/correcciones/[id]/aprobar/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: { include: { entrega: true } },
    },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'PENDIENTE_REVISION') {
    return NextResponse.json({ error: 'Solo se pueden aprobar correcciones pendientes de revisión' }, { status: 400 })
  }

  // Verificar que el usuario es el revisor de esa semana o admin
  const semana = correccion.asignacion.semana
  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return NextResponse.json({ error: 'Solo el revisor de la semana puede aprobar' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: {
        estado: 'APROBADA',
        aprobadaPorId: session.user.id,
        aprobadaEn: new Date(),
      },
    })

    await tx.entrega.update({
      where: { id: correccion.asignacion.entregaId },
      data: { estado: 'APROBADA' },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: 'aprobada',
        usuarioId: session.user.id,
      },
    })
  })

  return NextResponse.json({ ok: true })
}
```

- [ ] **Paso 9.4: Crear ruta de solicitud de cambios**

Crear `src/app/api/correcciones/[id]/cambios/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { comentario } = await request.json()

  if (!comentario?.trim()) {
    return NextResponse.json({ error: 'El comentario es requerido' }, { status: 400 })
  }

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: { asignacion: true },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'PENDIENTE_REVISION') {
    return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
  }

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana: correccion.asignacion.semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return NextResponse.json({ error: 'Solo el revisor puede pedir cambios' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: { estado: 'REQUIERE_CAMBIOS', comentarioRevisor: comentario },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: 'requiere_cambios',
        detalle: comentario,
        usuarioId: session.user.id,
      },
    })
  })

  return NextResponse.json({ ok: true })
}
```

- [ ] **Paso 9.5: Crear ruta de reenvío**

Crear `src/app/api/correcciones/[id]/reenviar/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: { asignacion: true },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'REQUIERE_CAMBIOS') {
    return NextResponse.json({ error: 'Solo se puede reenviar si requiere cambios' }, { status: 400 })
  }
  if (correccion.asignacion.docenteId !== session.user.id && session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: { estado: 'PENDIENTE_REVISION', comentarioRevisor: null },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: 'reenviada_a_revision',
        usuarioId: session.user.id,
      },
    })
  })

  return NextResponse.json({ ok: true })
}
```

- [ ] **Paso 9.6: Commit**

```bash
git add src/app/api/correcciones/
git commit -m "feat: API de correcciones con machine de estados completa (crear, editar, aprobar, cambios, reenviar)"
```

---

### Tarea 10: Vista "Mi Semana" (Docente)

**Files:**
- Create: `src/app/(dashboard)/mi-semana/page.tsx`
- Create: `src/components/correcciones/EstadoBadge.tsx`
- Modify: `src/app/(dashboard)/layout.tsx` (agregar helper de semana)

- [ ] **Paso 10.1: Crear componente EstadoBadge**

Crear `src/components/correcciones/EstadoBadge.tsx`:

```typescript
import { Badge } from '@/components/ui/badge'

type Estado = 'BORRADOR' | 'PENDIENTE_REVISION' | 'APROBADA' | 'REQUIERE_CAMBIOS' | 'PENDIENTE'

const CONFIG: Record<Estado, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  PENDIENTE: { label: 'Pendiente', variant: 'secondary' },
  BORRADOR: { label: 'Borrador', variant: 'outline' },
  PENDIENTE_REVISION: { label: 'En revisión', variant: 'default' },
  APROBADA: { label: 'Aprobada', variant: 'default' },
  REQUIERE_CAMBIOS: { label: 'Requiere cambios', variant: 'destructive' },
}

export function EstadoBadge({ estado }: { estado: Estado }) {
  const config = CONFIG[estado] ?? { label: estado, variant: 'secondary' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
```

- [ ] **Paso 10.2: Crear página "Mi semana"**

Crear `src/app/(dashboard)/mi-semana/page.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { EstadoBadge } from '@/components/correcciones/EstadoBadge'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

function getLunesDeSemana(fecha: Date = new Date()): Date {
  const d = new Date(fecha)
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function MiSemanaPage() {
  const session = await auth()
  if (!session) return null

  const semanaActual = getLunesDeSemana()

  const asignaciones = await prisma.asignacion.findMany({
    where: {
      docenteId: session.user.id,
      semana: semanaActual,
      archivada: false,
    },
    include: {
      entrega: {
        include: { alumno: true, tp: true },
      },
      correcciones: {
        orderBy: { creadaEn: 'desc' },
        take: 1,
      },
    },
    orderBy: { asignadoEn: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Mi semana — {semanaActual.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </h1>

      {asignaciones.length === 0 ? (
        <p className="text-slate-500 text-center py-12">
          No tenés entregas asignadas para esta semana.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Alumno</TableHead>
              <TableHead>TP</TableHead>
              <TableHead>MR</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {asignaciones.map((asignacion) => {
              const correccion = asignacion.correcciones[0]
              const estadoCorreccion = correccion?.estado ?? 'PENDIENTE'

              return (
                <TableRow key={asignacion.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{asignacion.entrega.alumno.nombre}</p>
                      <p className="text-sm text-slate-500">Legajo: {asignacion.entrega.alumno.legajo}</p>
                    </div>
                  </TableCell>
                  <TableCell>{asignacion.entrega.tp.titulo}</TableCell>
                  <TableCell>
                    <a
                      href={asignacion.entrega.urlMr}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Ver MR ↗
                    </a>
                  </TableCell>
                  <TableCell>
                    <EstadoBadge estado={estadoCorreccion as 'BORRADOR' | 'PENDIENTE_REVISION' | 'APROBADA' | 'REQUIERE_CAMBIOS' | 'PENDIENTE'} />
                  </TableCell>
                  <TableCell>
                    {correccion ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/correccion/${correccion.id}`}>
                          {estadoCorreccion === 'REQUIERE_CAMBIOS' ? 'Editar' : 'Ver / Editar'}
                        </Link>
                      </Button>
                    ) : (
                      <form action={`/api/correcciones/${asignacion.id}`} method="POST">
                        <Button type="submit" size="sm">
                          Iniciar corrección
                        </Button>
                      </form>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
```

> **Nota:** El botón "Iniciar corrección" requiere un Client Component para llamar a la API. Se refinará en Tarea 11.

- [ ] **Paso 10.3: Crear página de redirect en root**

Modificar `src/app/page.tsx`:

```typescript
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/mi-semana')
}
```

- [ ] **Paso 10.4: Verificar visualmente**

```bash
npm run dev
```

Ir a `http://localhost:3000/mi-semana` con sesión → debe mostrar tabla (vacía si no hay asignaciones). Verificar estilos y navegación.

- [ ] **Paso 10.5: Commit**

```bash
git add src/app/ src/components/
git commit -m "feat: vista Mi Semana con tabla de entregas asignadas y badges de estado"
```

---

### Tarea 11: Formulario de Corrección

**Files:**
- Create: `src/app/(dashboard)/correccion/[id]/page.tsx`
- Create: `src/components/correcciones/FormularioCorreccion.tsx`
- Create: `src/components/correcciones/ItemRubricaForm.tsx`
- Create: `src/components/correcciones/TextoMarkdown.tsx`

- [ ] **Paso 11.1: Crear componente ItemRubricaForm**

Crear `src/components/correcciones/ItemRubricaForm.tsx`:

```typescript
'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  tipo: 'NUMERICO' | 'CUALITATIVO'
  puntajeMaximo: number | null
  opcionesCualitativas: string[]
}

interface ValorItem {
  itemRubricaId: string
  puntaje: number | null
  valorCualitativo: string | null
  comentario: string | null
}

interface Props {
  item: ItemRubrica
  valor: ValorItem
  onChange: (valor: ValorItem) => void
  readonly?: boolean
}

export function ItemRubricaForm({ item, valor, onChange, readonly = false }: Props) {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div>
        <h3 className="font-medium text-slate-900">{item.titulo}</h3>
        {item.descripcion && (
          <p className="text-sm text-slate-500 mt-1">{item.descripcion}</p>
        )}
      </div>

      {item.tipo === 'NUMERICO' ? (
        <div>
          <Label>Puntaje (máx: {item.puntajeMaximo})</Label>
          <Input
            type="number"
            min={0}
            max={item.puntajeMaximo ?? undefined}
            step={0.5}
            value={valor.puntaje ?? ''}
            onChange={(e) =>
              onChange({
                ...valor,
                puntaje: e.target.value ? Number(e.target.value) : null,
              })
            }
            disabled={readonly}
            className="mt-1 w-32"
          />
        </div>
      ) : (
        <div>
          <Label>Valoración</Label>
          <Select
            value={valor.valorCualitativo ?? ''}
            onValueChange={(v) => onChange({ ...valor, valorCualitativo: v })}
            disabled={readonly}
          >
            <SelectTrigger className="mt-1 w-48">
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              {item.opcionesCualitativas.map((op) => (
                <SelectItem key={op} value={op}>
                  {op}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <Label>Comentario (opcional)</Label>
        <Textarea
          value={valor.comentario ?? ''}
          onChange={(e) => onChange({ ...valor, comentario: e.target.value })}
          disabled={readonly}
          placeholder="Observación sobre este ítem..."
          rows={2}
          className="mt-1"
        />
      </div>
    </div>
  )
}
```

- [ ] **Paso 11.2: Crear componente TextoMarkdown (copiar corrección)**

Crear `src/components/correcciones/TextoMarkdown.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generarTextoMarkdown } from '@/lib/markdown'

interface Props {
  tp: { titulo: string; tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA' }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaFinal: number | null
    items: Array<{
      itemRubrica: { titulo: string; tipo: 'NUMERICO' | 'CUALITATIVO' }
      puntaje: number | null
      puntajeMaximo: number | null
      comentario: string | null
    }>
  }
}

export function TextoMarkdown({ tp, alumno, correccion }: Props) {
  const [copiado, setCopiado] = useState(false)
  const texto = generarTextoMarkdown({ tp, alumno, correccion })

  async function copiar() {
    await navigator.clipboard.writeText(texto)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-slate-700">Texto para GitLab (Markdown)</h3>
        <Button onClick={copiar} variant="outline" size="sm">
          {copiado ? '✓ Copiado' : 'Copiar'}
        </Button>
      </div>
      <pre className="bg-slate-50 border rounded p-4 text-sm whitespace-pre-wrap font-mono text-slate-700 max-h-64 overflow-y-auto">
        {texto}
      </pre>
    </div>
  )
}
```

- [ ] **Paso 11.3: Crear FormularioCorreccion principal**

Crear `src/components/correcciones/FormularioCorreccion.tsx`:

```typescript
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ItemRubricaForm } from './ItemRubricaForm'
import { TextoMarkdown } from './TextoMarkdown'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { calcularNotaFinal } from '@/lib/calculos'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  tipo: 'NUMERICO' | 'CUALITATIVO'
  puntajeMaximo: number | null
  opcionesCualitativas: string[]
  peso: number
}

interface Correccion {
  id: string
  estado: string
  comentarioGeneral: string | null
  notaFinal: number | null
  comentarioRevisor: string | null
  items: Array<{
    itemRubricaId: string
    puntaje: number | null
    valorCualitativo: string | null
    comentario: string | null
  }>
}

interface Props {
  correccion: Correccion
  tp: {
    titulo: string
    tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
    notaMaxima: number | null
    rubrica: { items: ItemRubrica[] }
  }
  alumno: { nombre: string; legajo: string }
  urlMr: string
}

export function FormularioCorreccion({ correccion, tp, alumno, urlMr }: Props) {
  const router = useRouter()
  const esReadonly = correccion.estado === 'APROBADA' || correccion.estado === 'PENDIENTE_REVISION'

  const [comentarioGeneral, setComentarioGeneral] = useState(correccion.comentarioGeneral ?? '')
  const [valoresItems, setValoresItems] = useState<
    Array<{ itemRubricaId: string; puntaje: number | null; valorCualitativo: string | null; comentario: string | null }>
  >(
    tp.rubrica.items.map((item) => {
      const existente = correccion.items.find((i) => i.itemRubricaId === item.id)
      return existente ?? { itemRubricaId: item.id, puntaje: null, valorCualitativo: null, comentario: null }
    })
  )
  const [guardando, setGuardando] = useState(false)

  const notaCalculada = calcularNotaFinal({
    tipoEvaluacion: tp.tipoEvaluacion,
    notaMaxima: tp.notaMaxima,
    items: tp.rubrica.items.map((item, i) => ({
      tipo: item.tipo,
      peso: item.peso,
      puntaje: valoresItems[i]?.puntaje ?? null,
      puntajeMaximo: item.puntajeMaximo,
    })),
  })

  async function guardar(enviarARevision: boolean) {
    setGuardando(true)
    const res = await fetch(`/api/correcciones/${correccion.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comentarioGeneral,
        items: valoresItems.map((v, i) => ({
          ...v,
          tipo: tp.rubrica.items[i].tipo,
          peso: tp.rubrica.items[i].peso,
          puntajeMaximo: tp.rubrica.items[i].puntajeMaximo,
        })),
        enviarARevision,
      }),
    })
    setGuardando(false)
    if (res.ok) {
      router.refresh()
      if (enviarARevision) router.push('/mi-semana')
    }
  }

  async function reenviar() {
    setGuardando(true)
    await fetch(`/api/correcciones/${correccion.id}/reenviar`, { method: 'POST' })
    setGuardando(false)
    router.refresh()
    router.push('/mi-semana')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Encabezado */}
      <div className="bg-white border rounded-lg p-4">
        <h2 className="font-semibold text-lg">{tp.titulo}</h2>
        <p className="text-slate-600 text-sm mt-1">
          {alumno.nombre} — Legajo {alumno.legajo}
        </p>
        <a
          href={urlMr}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline text-sm"
        >
          Abrir MR en GitLab ↗
        </a>
      </div>

      {/* Alerta de cambios requeridos */}
      {correccion.comentarioRevisor && correccion.estado === 'REQUIERE_CAMBIOS' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-800">El revisor solicitó cambios:</h3>
          <p className="text-red-700 mt-1">{correccion.comentarioRevisor}</p>
        </div>
      )}

      {/* Ítems de rúbrica */}
      <div className="space-y-3">
        <h3 className="font-medium text-slate-900">Evaluación por ítem</h3>
        {tp.rubrica.items.map((item, i) => (
          <ItemRubricaForm
            key={item.id}
            item={item}
            valor={valoresItems[i]}
            onChange={(nuevoValor) => {
              const nuevos = [...valoresItems]
              nuevos[i] = nuevoValor
              setValoresItems(nuevos)
            }}
            readonly={esReadonly}
          />
        ))}
      </div>

      {/* Nota calculada */}
      {tp.tipoEvaluacion !== 'CUALITATIVA' && (
        <div className="bg-slate-50 border rounded-lg p-4">
          <p className="text-sm text-slate-600">Nota final calculada</p>
          <p className="text-2xl font-bold text-slate-900">
            {notaCalculada !== null ? notaCalculada : '—'}
            {tp.notaMaxima && <span className="text-slate-400 text-lg"> / {tp.notaMaxima}</span>}
          </p>
        </div>
      )}

      {/* Comentario general */}
      <div>
        <Label>Comentario general</Label>
        <Textarea
          value={comentarioGeneral}
          onChange={(e) => setComentarioGeneral(e.target.value)}
          disabled={esReadonly}
          placeholder="Feedback narrativo general para el alumno..."
          rows={5}
          className="mt-1"
        />
      </div>

      {/* Texto Markdown (solo si está aprobada) */}
      {correccion.estado === 'APROBADA' && (
        <TextoMarkdown
          tp={tp}
          alumno={alumno}
          correccion={{
            comentarioGeneral,
            notaFinal: notaCalculada,
            items: tp.rubrica.items.map((item, i) => ({
              itemRubrica: { titulo: item.titulo, tipo: item.tipo },
              puntaje: valoresItems[i]?.puntaje ?? null,
              puntajeMaximo: item.puntajeMaximo,
              comentario: valoresItems[i]?.comentario ?? null,
            })),
          }}
        />
      )}

      {/* Botones de acción */}
      {!esReadonly && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => guardar(false)}
            disabled={guardando}
          >
            Guardar borrador
          </Button>
          <Button
            onClick={() => guardar(true)}
            disabled={guardando}
          >
            Enviar a revisión
          </Button>
        </div>
      )}

      {correccion.estado === 'REQUIERE_CAMBIOS' && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => guardar(false)}
            disabled={guardando}
          >
            Guardar cambios
          </Button>
          <Button
            onClick={reenviar}
            disabled={guardando}
          >
            Reenviar a revisión
          </Button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Paso 11.4: Crear página de corrección**

Crear `src/app/(dashboard)/correccion/[id]/page.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import { FormularioCorreccion } from '@/components/correcciones/FormularioCorreccion'
import { puedeVerCorreccion } from '@/lib/permisos'

export default async function CorreccionPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await auth()
  if (!session) redirect('/login')

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: {
                include: {
                  rubrica: {
                    include: { items: { orderBy: { orden: 'asc' } } },
                  },
                },
              },
            },
          },
        },
      },
      items: true,
    },
  })

  if (!correccion) notFound()

  if (
    !puedeVerCorreccion(session.user, {
      estado: correccion.estado,
      asignacion: { docenteId: correccion.asignacion.docenteId },
    })
  ) {
    redirect('/mi-semana')
  }

  const { entrega } = correccion.asignacion

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Corrección — {entrega.alumno.nombre}
      </h1>
      <FormularioCorreccion
        correccion={{
          id: correccion.id,
          estado: correccion.estado,
          comentarioGeneral: correccion.comentarioGeneral,
          notaFinal: correccion.notaFinal ? Number(correccion.notaFinal) : null,
          comentarioRevisor: correccion.comentarioRevisor,
          items: correccion.items.map((i) => ({
            itemRubricaId: i.itemRubricaId,
            puntaje: i.puntaje ? Number(i.puntaje) : null,
            valorCualitativo: i.valorCualitativo,
            comentario: i.comentario,
          })),
        }}
        tp={{
          titulo: entrega.tp.titulo,
          tipoEvaluacion: entrega.tp.tipoEvaluacion,
          notaMaxima: entrega.tp.notaMaxima ? Number(entrega.tp.notaMaxima) : null,
          rubrica: {
            items: (entrega.tp.rubrica?.items ?? []).map((item) => ({
              id: item.id,
              titulo: item.titulo,
              descripcion: item.descripcion,
              tipo: item.tipo,
              puntajeMaximo: item.puntajeMaximo ? Number(item.puntajeMaximo) : null,
              opcionesCualitativas: item.opcionesCualitativas,
              peso: Number(item.peso),
            })),
          },
        }}
        alumno={{
          nombre: entrega.alumno.nombre,
          legajo: entrega.alumno.legajo,
        }}
        urlMr={entrega.urlMr}
      />
    </div>
  )
}
```

- [ ] **Paso 11.5: Commit**

```bash
git add src/app/(dashboard)/correccion/ src/components/correcciones/
git commit -m "feat: formulario de corrección con ítems de rúbrica, cálculo en tiempo real y exportación Markdown"
```

---

### Tarea 12: Tablero de Revisión

**Files:**
- Create: `src/app/(dashboard)/revision/page.tsx`
- Create: `src/app/(dashboard)/revision/[id]/page.tsx`
- Create: `src/components/revision/TablaRevision.tsx`

- [ ] **Paso 12.1: Crear componente TablaRevision**

Crear `src/components/revision/TablaRevision.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

interface Correccion {
  id: string
  notaFinal: number | null
  asignacion: {
    entrega: {
      alumno: { nombre: string; legajo: string }
      tp: { titulo: string }
    }
    docente: { nombre: string }
  }
}

interface Props {
  correcciones: Correccion[]
  total: number
  aprobadas: number
}

export function TablaRevision({ correcciones, total, aprobadas }: Props) {
  const router = useRouter()
  const [seleccionadas, setSeleccionadas] = useState<Set<string>>(new Set())
  const [procesando, setProcesando] = useState(false)

  function toggleSeleccion(id: string) {
    setSeleccionadas((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function aprobarSeleccionadas() {
    setProcesando(true)
    await Promise.all(
      Array.from(seleccionadas).map((id) =>
        fetch(`/api/correcciones/${id}/aprobar`, { method: 'POST' })
      )
    )
    setProcesando(false)
    setSeleccionadas(new Set())
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* Progreso */}
      <div className="bg-white border rounded-lg p-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-600">Progreso de la semana</p>
          <p className="text-xl font-bold">
            {aprobadas} / {total} correcciones aprobadas
          </p>
        </div>
        {seleccionadas.size > 0 && (
          <Button onClick={aprobarSeleccionadas} disabled={procesando}>
            Aprobar seleccionadas ({seleccionadas.size})
          </Button>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"></TableHead>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente</TableHead>
            <TableHead>Nota</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {correcciones.map((correccion) => (
            <TableRow key={correccion.id}>
              <TableCell>
                <Checkbox
                  checked={seleccionadas.has(correccion.id)}
                  onCheckedChange={() => toggleSeleccion(correccion.id)}
                />
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">
                    {correccion.asignacion.entrega.alumno.nombre}
                  </p>
                  <p className="text-sm text-slate-500">
                    {correccion.asignacion.entrega.alumno.legajo}
                  </p>
                </div>
              </TableCell>
              <TableCell>{correccion.asignacion.entrega.tp.titulo}</TableCell>
              <TableCell>{correccion.asignacion.docente.nombre}</TableCell>
              <TableCell>
                {correccion.notaFinal !== null ? correccion.notaFinal : '—'}
              </TableCell>
              <TableCell>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/revision/${correccion.id}`}>Revisar</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {correcciones.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                No hay correcciones pendientes de revisión.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 12.2: Crear página principal del tablero**

Crear `src/app/(dashboard)/revision/page.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { TablaRevision } from '@/components/revision/TablaRevision'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function RevisionPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const semana = getLunesDeSemana()

  // Verificar que el usuario es revisor o admin
  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No sos el revisor de esta semana.</p>
      </div>
    )
  }

  const pendientes = await prisma.correccion.findMany({
    where: {
      estado: 'PENDIENTE_REVISION',
      asignacion: { semana, archivada: false },
    },
    include: {
      asignacion: {
        include: {
          entrega: { include: { alumno: true, tp: true } },
          docente: { select: { id: true, nombre: true } },
        },
      },
    },
    orderBy: { actualizadaEn: 'asc' },
  })

  const totalSemana = await prisma.correccion.count({
    where: { asignacion: { semana, archivada: false } },
  })

  const aprobadasSemana = await prisma.correccion.count({
    where: { estado: 'APROBADA', asignacion: { semana, archivada: false } },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Tablero de revisión — semana del{' '}
        {semana.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </h1>
      <TablaRevision
        correcciones={pendientes.map((c) => ({
          id: c.id,
          notaFinal: c.notaFinal ? Number(c.notaFinal) : null,
          asignacion: {
            entrega: {
              alumno: { nombre: c.asignacion.entrega.alumno.nombre, legajo: c.asignacion.entrega.alumno.legajo },
              tp: { titulo: c.asignacion.entrega.tp.titulo },
            },
            docente: { nombre: c.asignacion.docente.nombre },
          },
        }))}
        total={totalSemana}
        aprobadas={aprobadasSemana}
      />
    </div>
  )
}
```

- [ ] **Paso 12.3: Crear vista de revisión individual**

Crear `src/app/(dashboard)/revision/[id]/page.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import { FormularioCorreccion } from '@/components/correcciones/FormularioCorreccion'
import { AccionesRevisor } from '@/components/revision/AccionesRevisor'

export default async function RevisionCorreccionPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await auth()
  if (!session) redirect('/login')

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: { include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } } },
            },
          },
          docente: { select: { id: true, nombre: true } },
        },
      },
      items: { include: { itemRubrica: true } },
      aprobadaPor: { select: { nombre: true } },
    },
  })

  if (!correccion) notFound()

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana: correccion.asignacion.semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) redirect('/revision')

  const { entrega } = correccion.asignacion

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">
          Revisión — {entrega.alumno.nombre}
        </h1>
        <p className="text-sm text-slate-500">
          Corrección de: {correccion.asignacion.docente.nombre}
        </p>
      </div>

      <FormularioCorreccion
        correccion={{
          id: correccion.id,
          estado: correccion.estado,
          comentarioGeneral: correccion.comentarioGeneral,
          notaFinal: correccion.notaFinal ? Number(correccion.notaFinal) : null,
          comentarioRevisor: correccion.comentarioRevisor,
          items: correccion.items.map((i) => ({
            itemRubricaId: i.itemRubricaId,
            puntaje: i.puntaje ? Number(i.puntaje) : null,
            valorCualitativo: i.valorCualitativo,
            comentario: i.comentario,
          })),
        }}
        tp={{
          titulo: entrega.tp.titulo,
          tipoEvaluacion: entrega.tp.tipoEvaluacion,
          notaMaxima: entrega.tp.notaMaxima ? Number(entrega.tp.notaMaxima) : null,
          rubrica: {
            items: (entrega.tp.rubrica?.items ?? []).map((item) => ({
              id: item.id,
              titulo: item.titulo,
              descripcion: item.descripcion,
              tipo: item.tipo,
              puntajeMaximo: item.puntajeMaximo ? Number(item.puntajeMaximo) : null,
              opcionesCualitativas: item.opcionesCualitativas,
              peso: Number(item.peso),
            })),
          },
        }}
        alumno={{ nombre: entrega.alumno.nombre, legajo: entrega.alumno.legajo }}
        urlMr={entrega.urlMr}
      />

      {correccion.estado === 'PENDIENTE_REVISION' && (
        <AccionesRevisor correccionId={correccion.id} />
      )}
    </div>
  )
}
```

- [ ] **Paso 12.4: Crear componente AccionesRevisor**

Crear `src/components/revision/AccionesRevisor.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export function AccionesRevisor({ correccionId }: { correccionId: string }) {
  const router = useRouter()
  const [comentario, setComentario] = useState('')
  const [mostrarFormCambios, setMostrarFormCambios] = useState(false)
  const [procesando, setProcesando] = useState(false)

  async function aprobar() {
    setProcesando(true)
    await fetch(`/api/correcciones/${correccionId}/aprobar`, { method: 'POST' })
    setProcesando(false)
    router.push('/revision')
    router.refresh()
  }

  async function pedirCambios() {
    if (!comentario.trim()) return
    setProcesando(true)
    await fetch(`/api/correcciones/${correccionId}/cambios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comentario }),
    })
    setProcesando(false)
    router.push('/revision')
    router.refresh()
  }

  return (
    <div className="bg-white border rounded-lg p-6 space-y-4">
      <h3 className="font-medium text-slate-900">Acciones del revisor</h3>

      {!mostrarFormCambios ? (
        <div className="flex gap-3">
          <Button onClick={aprobar} disabled={procesando}>
            Aprobar corrección
          </Button>
          <Button
            variant="outline"
            onClick={() => setMostrarFormCambios(true)}
            disabled={procesando}
          >
            Requiere cambios
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <Label>Comentario para el docente</Label>
            <Textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Indicá qué cambios son necesarios..."
              rows={4}
              className="mt-1"
            />
          </div>
          <div className="flex gap-3">
            <Button onClick={pedirCambios} disabled={procesando || !comentario.trim()} variant="destructive">
              Enviar solicitud de cambios
            </Button>
            <Button variant="ghost" onClick={() => setMostrarFormCambios(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Paso 12.5: Commit**

```bash
git add src/app/(dashboard)/revision/ src/components/revision/
git commit -m "feat: tablero de revisión con aprobación individual y en bloque, y acciones del revisor"
```

---

### Tarea 13: Paneles de Administración

**Files:**
- Create: `src/app/(dashboard)/admin/page.tsx`
- Create: `src/app/(dashboard)/admin/usuarios/page.tsx`
- Create: `src/app/(dashboard)/admin/tps/page.tsx`
- Create: `src/app/(dashboard)/admin/alumnos/page.tsx`
- Create: `src/app/(dashboard)/admin/entregas/page.tsx`
- Create: `src/app/(dashboard)/admin/asignaciones/page.tsx`
- Create: `src/app/(dashboard)/admin/revisores/page.tsx`

- [ ] **Paso 13.1: Crear guard de admin para el layout de admin**

Crear `src/app/(dashboard)/admin/layout.tsx`:

```typescript
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    redirect('/mi-semana')
  }

  return (
    <div>
      <div className="mb-6 flex gap-4 text-sm border-b pb-4">
        {[
          { href: '/admin', label: 'Dashboard' },
          { href: '/admin/usuarios', label: 'Usuarios' },
          { href: '/admin/tps', label: 'TPs' },
          { href: '/admin/alumnos', label: 'Alumnos' },
          { href: '/admin/entregas', label: 'Entregas' },
          { href: '/admin/asignaciones', label: 'Asignaciones' },
          { href: '/admin/revisores', label: 'Revisores' },
        ].map((item) => (
          <a key={item.href} href={item.href} className="text-slate-600 hover:text-slate-900">
            {item.label}
          </a>
        ))}
      </div>
      {children}
    </div>
  )
}
```

- [ ] **Paso 13.2: Crear dashboard de admin con métricas básicas**

Crear `src/app/(dashboard)/admin/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function AdminPage() {
  const semana = getLunesDeSemana()

  const [totalEntregas, totalCorregidas, totalAprobadas, totalAsignaciones] =
    await Promise.all([
      prisma.entrega.count(),
      prisma.correccion.count({ where: { estado: { in: ['PENDIENTE_REVISION', 'APROBADA'] } } }),
      prisma.correccion.count({ where: { estado: 'APROBADA', asignacion: { semana } } }),
      prisma.asignacion.count({ where: { semana, archivada: false } }),
    ])

  const metricas = [
    { label: 'Asignaciones esta semana', valor: totalAsignaciones },
    { label: 'Correcciones esta semana aprobadas', valor: totalAprobadas },
    { label: 'Total correcciones enviadas', valor: totalCorregidas },
    { label: 'Total entregas registradas', valor: totalEntregas },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Panel de administración</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metricas.map((m) => (
          <div key={m.label} className="bg-white border rounded-lg p-4">
            <p className="text-sm text-slate-500">{m.label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{m.valor}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Paso 13.3: Crear página de gestión de usuarios**

Crear `src/app/(dashboard)/admin/usuarios/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionUsuarios } from '@/components/admin/GestionUsuarios'

export default async function UsuariosPage() {
  const usuarios = await prisma.usuario.findMany({
    select: { id: true, nombre: true, email: true, rol: true, activo: true, creadoEn: true },
    orderBy: { nombre: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de usuarios</h1>
      <GestionUsuarios usuarios={usuarios} />
    </div>
  )
}
```

Crear `src/components/admin/GestionUsuarios.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface Usuario {
  id: string; nombre: string; email: string; rol: string; activo: boolean; creadoEn: Date
}

export function GestionUsuarios({ usuarios }: { usuarios: Usuario[] }) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '', rol: 'DOCENTE' })
  const [error, setError] = useState('')

  async function crearUsuario(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error)
      return
    }
    setDialogOpen(false)
    setForm({ nombre: '', email: '', password: '', rol: 'DOCENTE' })
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button>Nuevo usuario</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear usuario</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearUsuario} className="space-y-3">
            <div>
              <Label>Nombre</Label>
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Contraseña</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Rol</Label>
              <Select value={form.rol} onValueChange={(v) => setForm({ ...form, rol: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DOCENTE">Docente</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full">Crear</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usuarios.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">{u.nombre}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.rol}</TableCell>
              <TableCell>
                <Badge variant={u.activo ? 'default' : 'secondary'}>
                  {u.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 13.4: Crear páginas de alumnos y entregas (admin)**

Crear `src/app/(dashboard)/admin/alumnos/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionAlumnos } from '@/components/admin/GestionAlumnos'

export default async function AlumnosPage() {
  const alumnos = await prisma.alumno.findMany({ orderBy: { nombre: 'asc' } })
  const tps = await prisma.tP.findMany({ where: { activo: true }, orderBy: { semana: 'desc' } })
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de alumnos</h1>
      <GestionAlumnos alumnos={alumnos} />
    </div>
  )
}
```

Crear `src/components/admin/GestionAlumnos.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface Alumno { id: string; nombre: string; legajo: string; email: string | null; activo: boolean }

export function GestionAlumnos({ alumnos }: { alumnos: Alumno[] }) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ nombre: '', legajo: '', email: '' })
  const [error, setError] = useState('')

  async function crearAlumno(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/alumnos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error)
      return
    }
    setDialogOpen(false)
    setForm({ nombre: '', legajo: '', email: '' })
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button>Nuevo alumno</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Agregar alumno</DialogTitle></DialogHeader>
          <form onSubmit={crearAlumno} className="space-y-3">
            <div>
              <Label>Nombre completo</Label>
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Legajo</Label>
              <Input value={form.legajo} onChange={(e) => setForm({ ...form, legajo: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Email (opcional)</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full">Agregar</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Legajo</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alumnos.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-medium">{a.nombre}</TableCell>
              <TableCell>{a.legajo}</TableCell>
              <TableCell>{a.email ?? '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 13.5: Crear páginas de TPs, asignaciones y revisores (admin)**

Crear `src/app/(dashboard)/admin/tps/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionTPs } from '@/components/admin/GestionTPs'

export default async function TPsPage() {
  const tps = await prisma.tP.findMany({
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
    orderBy: { semana: 'desc' },
  })
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de TPs</h1>
      <GestionTPs tps={tps} />
    </div>
  )
}
```

Crear `src/components/admin/GestionTPs.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface TP {
  id: string; titulo: string; semana: Date; tipoEvaluacion: string; notaMaxima: number | null;
  activo: boolean; rubrica: { items: Array<{ id: string; titulo: string }> } | null
}

export function GestionTPs({ tps }: { tps: TP[] }) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({
    titulo: '', semana: '', tipoEvaluacion: 'NUMERICA', notaMaxima: '10',
  })
  const [error, setError] = useState('')

  async function crearTP(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/tps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error)
      return
    }
    setDialogOpen(false)
    setForm({ titulo: '', semana: '', tipoEvaluacion: 'NUMERICA', notaMaxima: '10' })
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button>Nuevo TP</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Crear TP</DialogTitle></DialogHeader>
          <form onSubmit={crearTP} className="space-y-3">
            <div>
              <Label>Título</Label>
              <Input value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required placeholder="TP3 - Manejo de excepciones" className="mt-1" />
            </div>
            <div>
              <Label>Semana (lunes)</Label>
              <Input type="date" value={form.semana} onChange={(e) => setForm({ ...form, semana: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Tipo de evaluación</Label>
              <Select value={form.tipoEvaluacion} onValueChange={(v) => setForm({ ...form, tipoEvaluacion: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="NUMERICA">Numérica</SelectItem>
                  <SelectItem value="CUALITATIVA">Cualitativa</SelectItem>
                  <SelectItem value="MIXTA">Mixta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.tipoEvaluacion !== 'CUALITATIVA' && (
              <div>
                <Label>Nota máxima</Label>
                <Input type="number" min={1} max={100} value={form.notaMaxima} onChange={(e) => setForm({ ...form, notaMaxima: e.target.value })} className="mt-1 w-24" />
              </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full">Crear</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Semana</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Ítems rúbrica</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tps.map((tp) => (
            <TableRow key={tp.id}>
              <TableCell className="font-medium">{tp.titulo}</TableCell>
              <TableCell>{new Date(tp.semana).toLocaleDateString('es-AR')}</TableCell>
              <TableCell>{tp.tipoEvaluacion}</TableCell>
              <TableCell>{tp.rubrica?.items.length ?? 0} ítems</TableCell>
              <TableCell>
                <Badge variant={tp.activo ? 'default' : 'secondary'}>
                  {tp.activo ? 'Activo' : 'Archivado'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

Crear `src/app/(dashboard)/admin/asignaciones/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionAsignaciones } from '@/components/admin/GestionAsignaciones'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function AsignacionesPage() {
  const semana = getLunesDeSemana()

  const [asignaciones, docentes, entregas] = await Promise.all([
    prisma.asignacion.findMany({
      where: { semana, archivada: false },
      include: {
        entrega: { include: { alumno: true, tp: true } },
        docente: { select: { id: true, nombre: true } },
      },
      orderBy: { asignadoEn: 'desc' },
    }),
    prisma.usuario.findMany({
      where: { activo: true },
      select: { id: true, nombre: true },
      orderBy: { nombre: 'asc' },
    }),
    prisma.entrega.findMany({
      where: { estado: { not: 'APROBADA' } },
      include: { alumno: true, tp: true },
      orderBy: { fechaEntrega: 'desc' },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Asignaciones — semana del {semana.toLocaleDateString('es-AR')}
      </h1>
      <GestionAsignaciones
        asignaciones={asignaciones.map((a) => ({
          id: a.id,
          entrega: { id: a.entrega.id, alumno: a.entrega.alumno, tp: a.entrega.tp },
          docente: a.docente,
        }))}
        docentes={docentes}
        entregas={entregas.map((e) => ({ id: e.id, alumno: e.alumno, tp: e.tp }))}
        semana={semana.toISOString().split('T')[0]}
      />
    </div>
  )
}
```

Crear `src/components/admin/GestionAsignaciones.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface Props {
  asignaciones: Array<{
    id: string
    entrega: { id: string; alumno: { nombre: string; legajo: string }; tp: { titulo: string } }
    docente: { id: string; nombre: string }
  }>
  docentes: Array<{ id: string; nombre: string }>
  entregas: Array<{ id: string; alumno: { nombre: string; legajo: string }; tp: { titulo: string } }>
  semana: string
}

export function GestionAsignaciones({ asignaciones, docentes, entregas, semana }: Props) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ entregaId: '', docenteId: '' })

  async function crearAsignacion(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/asignaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, semana }),
    })
    setDialogOpen(false)
    setForm({ entregaId: '', docenteId: '' })
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button>Nueva asignación</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Asignar entrega</DialogTitle></DialogHeader>
          <form onSubmit={crearAsignacion} className="space-y-3">
            <div>
              <Label>Entrega</Label>
              <Select value={form.entregaId} onValueChange={(v) => setForm({ ...form, entregaId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar entrega..." /></SelectTrigger>
                <SelectContent>
                  {entregas.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.alumno.nombre} ({e.alumno.legajo}) — {e.tp.titulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Docente</Label>
              <Select value={form.docenteId} onValueChange={(v) => setForm({ ...form, docenteId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar docente..." /></SelectTrigger>
                <SelectContent>
                  {docentes.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={!form.entregaId || !form.docenteId}>
              Asignar
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente asignado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {asignaciones.map((a) => (
            <TableRow key={a.id}>
              <TableCell>{a.entrega.alumno.nombre} ({a.entrega.alumno.legajo})</TableCell>
              <TableCell>{a.entrega.tp.titulo}</TableCell>
              <TableCell>{a.docente.nombre}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

Crear `src/app/(dashboard)/admin/revisores/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionRevisores } from '@/components/admin/GestionRevisores'

export default async function RevisoresPage() {
  const [semanas, docentes] = await Promise.all([
    prisma.semanaRevision.findMany({
      include: { revisor: { select: { nombre: true } } },
      orderBy: { semana: 'desc' },
      take: 10,
    }),
    prisma.usuario.findMany({
      where: { activo: true },
      select: { id: true, nombre: true },
      orderBy: { nombre: 'asc' },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de revisores por semana</h1>
      <GestionRevisores semanas={semanas} docentes={docentes} />
    </div>
  )
}
```

Crear `src/components/admin/GestionRevisores.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface Props {
  semanas: Array<{ id: string; semana: Date; revisor: { nombre: string } }>
  docentes: Array<{ id: string; nombre: string }>
}

export function GestionRevisores({ semanas, docentes }: Props) {
  const router = useRouter()
  const [form, setForm] = useState({ semana: '', revisorId: '' })

  async function asignarRevisor(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/semanas-revision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setForm({ semana: '', revisorId: '' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={asignarRevisor} className="bg-white border rounded-lg p-4 space-y-3 max-w-md">
        <h3 className="font-medium">Asignar revisor para semana</h3>
        <div>
          <Label>Semana (lunes)</Label>
          <Input type="date" value={form.semana} onChange={(e) => setForm({ ...form, semana: e.target.value })} required className="mt-1" />
        </div>
        <div>
          <Label>Revisor</Label>
          <Select value={form.revisorId} onValueChange={(v) => setForm({ ...form, revisorId: v })}>
            <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar docente..." /></SelectTrigger>
            <SelectContent>
              {docentes.map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={!form.semana || !form.revisorId}>Asignar</Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Semana</TableHead>
            <TableHead>Revisor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {semanas.map((s) => (
            <TableRow key={s.id}>
              <TableCell>{new Date(s.semana).toLocaleDateString('es-AR')}</TableCell>
              <TableCell>{s.revisor.nombre}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 13.6: Crear página de entregas admin**

Crear `src/app/(dashboard)/admin/entregas/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { GestionEntregas } from '@/components/admin/GestionEntregas'

export default async function EntregasPage() {
  const [entregas, alumnos, tps] = await Promise.all([
    prisma.entrega.findMany({
      include: { alumno: true, tp: true },
      orderBy: { fechaEntrega: 'desc' },
      take: 50,
    }),
    prisma.alumno.findMany({ where: { activo: true }, orderBy: { nombre: 'asc' } }),
    prisma.tP.findMany({ where: { activo: true }, orderBy: { semana: 'desc' } }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de entregas</h1>
      <GestionEntregas
        entregas={entregas.map((e) => ({ id: e.id, alumno: e.alumno, tp: e.tp, urlMr: e.urlMr, estado: e.estado }))}
        alumnos={alumnos}
        tps={tps.map((t) => ({ id: t.id, titulo: t.titulo }))}
      />
    </div>
  )
}
```

Crear `src/components/admin/GestionEntregas.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface Props {
  entregas: Array<{ id: string; alumno: { nombre: string; legajo: string }; tp: { titulo: string }; urlMr: string; estado: string }>
  alumnos: Array<{ id: string; nombre: string; legajo: string }>
  tps: Array<{ id: string; titulo: string }>
}

export function GestionEntregas({ entregas, alumnos, tps }: Props) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ alumnoId: '', tpId: '', urlMr: '' })

  async function crearEntrega(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/entregas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setDialogOpen(false)
    setForm({ alumnoId: '', tpId: '', urlMr: '' })
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild><Button>Nueva entrega</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Registrar entrega</DialogTitle></DialogHeader>
          <form onSubmit={crearEntrega} className="space-y-3">
            <div>
              <Label>Alumno</Label>
              <Select value={form.alumnoId} onValueChange={(v) => setForm({ ...form, alumnoId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar alumno..." /></SelectTrigger>
                <SelectContent>
                  {alumnos.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.nombre} ({a.legajo})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>TP</Label>
              <Select value={form.tpId} onValueChange={(v) => setForm({ ...form, tpId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar TP..." /></SelectTrigger>
                <SelectContent>
                  {tps.map((tp) => (
                    <SelectItem key={tp.id} value={tp.id}>{tp.titulo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL de la MR</Label>
              <Input type="url" value={form.urlMr} onChange={(e) => setForm({ ...form, urlMr: e.target.value })} placeholder="https://gitlab.com/..." required className="mt-1" />
            </div>
            <Button type="submit" className="w-full" disabled={!form.alumnoId || !form.tpId || !form.urlMr}>
              Registrar
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>MR</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entregas.map((e) => (
            <TableRow key={e.id}>
              <TableCell>{e.alumno.nombre} ({e.alumno.legajo})</TableCell>
              <TableCell>{e.tp.titulo}</TableCell>
              <TableCell>
                <a href={e.urlMr} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                  Ver MR ↗
                </a>
              </TableCell>
              <TableCell>{e.estado}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 13.7: Commit**

```bash
git add src/app/(dashboard)/admin/ src/components/admin/
git commit -m "feat: paneles de administración completos (usuarios, TPs, alumnos, entregas, asignaciones, revisores)"
```

---

### Tarea 14: Verificación E2E de Fase 1 y checkpoint

- [ ] **Paso 14.1: Ejecutar todos los tests unitarios**

```bash
npm run test:run
```

Esperado: PASS en todos los tests de `tests/lib/`.

- [ ] **Paso 14.2: Build de producción**

```bash
npm run build
```

Esperado: `✓ Compiled successfully`. Si hay errores de tipos, resolverlos.

- [ ] **Paso 14.3: Smoke test manual del flujo completo**

Con la app corriendo (`npm run dev`):

1. Login como admin → ver Mi semana vacía
2. Admin → Usuarios → Crear un docente ("Ana Docente", ana@uni.edu, pass123)
3. Admin → TPs → Crear un TP ("TP1 - Introducción", semana actual, Numérica, nota máx 10)
4. Admin → Alumnos → Crear alumno ("Pedro Pérez", legajo "54321")
5. Admin → Entregas → Crear entrega (Pedro, TP1, https://gitlab.com/ejemplo/mr/1)
6. Admin → Asignaciones → Asignar Ana a la entrega de Pedro
7. Admin → Revisores → Asignar un revisor para la semana actual
8. Cerrar sesión → Login como Ana (ana@uni.edu, pass123)
9. Mi semana → ver la entrega de Pedro → click "Iniciar corrección"
10. Completar formulario → Guardar borrador → Enviar a revisión
11. Cerrar sesión → Login como revisor → Tablero de revisión → Aprobar
12. Login como Ana → ver corrección Aprobada → Copiar texto Markdown

- [ ] **Paso 14.4: Anotar issues encontrados y corregirlos**

Anotar cualquier error o comportamiento inesperado. Corregir antes de continuar.

- [ ] **Paso 14.5: Commit de checkpoint**

```bash
git add -A
git commit -m "checkpoint: Fase 1 completa — Core MVP funcional"
```

---

## 🎯 CHECKPOINT FASE 1
**Estado esperado al llegar aquí:**
- ✅ Auth con NextAuth (login/logout/sesión)
- ✅ ABM de Alumnos, TPs, Rúbricas, Usuarios
- ✅ Carga de entregas y asignaciones
- ✅ Formulario de corrección con ítems de rúbrica
- ✅ Cálculo automático de nota final
- ✅ Flujo de estados: borrador → revisión → aprobada / requiere_cambios
- ✅ Tablero de revisión semanal
- ✅ Exportación de texto Markdown para GitLab
- ✅ Todos los tests unitarios pasando
- ✅ Build de producción sin errores

**Para retomar aquí:** `git log` → encontrar commit "checkpoint: Fase 1 completa"

---

## ═══════════════════════════════════════
## FASE 2 — CALIBRACIÓN Y EXPERIENCIA (Tareas 15–19)
## ═══════════════════════════════════════

---

### Tarea 15: Panel de calibración

**Files:**
- Create: `src/app/api/calibracion/route.ts`
- Create: `src/lib/calibracion.ts`
- Create: `tests/lib/calibracion.test.ts`
- Modify: `src/components/correcciones/FormularioCorreccion.tsx` (agregar panel lateral)
- Create: `src/components/correcciones/PanelCalibracion.tsx`

- [ ] **Paso 15.1: Escribir tests de lógica de calibración**

Crear `tests/lib/calibracion.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { calcularDesvio, estaFueraDeUmbral } from '@/lib/calibracion'

describe('calcularDesvio', () => {
  it('retorna 0 si no hay promedio', () => {
    expect(calcularDesvio(8, null)).toBe(0)
  })

  it('calcula desvío positivo', () => {
    expect(calcularDesvio(9, 6)).toBe(3)
  })

  it('calcula desvío negativo', () => {
    expect(calcularDesvio(4, 7)).toBe(-3)
  })
})

describe('estaFueraDeUmbral', () => {
  it('retorna false si no hay promedio', () => {
    expect(estaFueraDeUmbral(8, null, 2)).toBe(false)
  })

  it('retorna true si el desvío supera el umbral', () => {
    expect(estaFueraDeUmbral(9, 5, 2)).toBe(true)
  })

  it('retorna false si el desvío está dentro del umbral', () => {
    expect(estaFueraDeUmbral(6, 5, 2)).toBe(false)
  })

  it('retorna false si el desvío es exactamente el umbral', () => {
    expect(estaFueraDeUmbral(7, 5, 2)).toBe(false)
  })
})
```

- [ ] **Paso 15.2: Ejecutar test para verificar que falla**

```bash
npm run test:run -- tests/lib/calibracion.test.ts
```

Esperado: FAIL.

- [ ] **Paso 15.3: Implementar lógica de calibración**

Crear `src/lib/calibracion.ts`:

```typescript
export function calcularDesvio(puntaje: number, promedio: number | null): number {
  if (promedio === null) return 0
  return puntaje - promedio
}

export function estaFueraDeUmbral(
  puntaje: number,
  promedio: number | null,
  umbral: number
): boolean {
  if (promedio === null) return false
  return Math.abs(puntaje - promedio) > umbral
}
```

- [ ] **Paso 15.4: Ejecutar tests y verificar que pasan**

```bash
npm run test:run -- tests/lib/calibracion.test.ts
```

Esperado: PASS.

- [ ] **Paso 15.5: Crear API de calibración**

Crear `src/app/api/calibracion/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const itemRubricaId = searchParams.get('itemRubricaId')
  const tpId = searchParams.get('tpId')

  if (!itemRubricaId || !tpId) {
    return NextResponse.json({ error: 'Parámetros requeridos' }, { status: 400 })
  }

  // Solo mostrar correcciones APROBADAS (spec: "solo si ya están aprobadas")
  const itemsAprobados = await prisma.itemCorreccion.findMany({
    where: {
      itemRubricaId,
      puntaje: { not: null },
      correccion: {
        estado: 'APROBADA',
        asignacion: {
          entrega: { tpId },
        },
      },
    },
    include: {
      correccion: {
        include: {
          asignacion: {
            include: {
              entrega: { include: { alumno: true } },
              docente: { select: { nombre: true } },
            },
          },
          aprobadaPor: { select: { nombre: true } },
        },
      },
    },
    orderBy: { correccion: { aprobadaEn: 'desc' } },
    take: 5,
  })

  const puntajes = itemsAprobados
    .map((i) => (i.puntaje ? Number(i.puntaje) : null))
    .filter((p): p is number => p !== null)

  const promedio =
    puntajes.length > 0
      ? Math.round((puntajes.reduce((a, b) => a + b, 0) / puntajes.length) * 100) / 100
      : null

  return NextResponse.json({
    historial: itemsAprobados.map((i) => ({
      puntaje: i.puntaje ? Number(i.puntaje) : null,
      comentario: i.comentario,
      docente: i.correccion.asignacion.docente.nombre,
      alumno: i.correccion.asignacion.entrega.alumno.nombre,
      aprobadaEn: i.correccion.aprobadaEn,
    })),
    promedio,
    cantidadMuestras: puntajes.length,
  })
}
```

- [ ] **Paso 15.6: Crear componente PanelCalibracion**

Crear `src/components/correcciones/PanelCalibracion.tsx`:

```typescript
'use client'

import { useEffect, useState } from 'react'
import { estaFueraDeUmbral } from '@/lib/calibracion'

interface EntradaHistorial {
  puntaje: number | null
  comentario: string | null
  docente: string
  alumno: string
  aprobadaEn: string | null
}

interface DatosCalibracion {
  historial: EntradaHistorial[]
  promedio: number | null
  cantidadMuestras: number
}

interface Props {
  itemRubricaId: string
  tpId: string
  puntajeActual: number | null
  umbral?: number
}

const UMBRAL_DEFAULT = 2

export function PanelCalibracion({
  itemRubricaId,
  tpId,
  puntajeActual,
  umbral = UMBRAL_DEFAULT,
}: Props) {
  const [datos, setDatos] = useState<DatosCalibracion | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    fetch(`/api/calibracion?itemRubricaId=${itemRubricaId}&tpId=${tpId}`)
      .then((r) => r.json())
      .then(setDatos)
      .finally(() => setCargando(false))
  }, [itemRubricaId, tpId])

  if (cargando) return <p className="text-sm text-slate-400">Cargando historial...</p>
  if (!datos || datos.cantidadMuestras === 0) {
    return <p className="text-sm text-slate-400">Sin historial para este ítem.</p>
  }

  const alertaDesvio =
    puntajeActual !== null && estaFueraDeUmbral(puntajeActual, datos.promedio, umbral)

  return (
    <div className="text-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-slate-600">Promedio histórico:</span>
        <span className="font-medium">{datos.promedio}</span>
      </div>

      {alertaDesvio && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-yellow-800 text-xs">
          ⚠ Tu puntaje ({puntajeActual}) se desvía más de {umbral} puntos del promedio ({datos.promedio}).
          Esto es solo informativo.
        </div>
      )}

      <div className="space-y-1">
        <p className="text-slate-500 text-xs">Últimas correcciones:</p>
        {datos.historial.map((h, i) => (
          <div key={i} className="bg-slate-50 rounded p-2 text-xs">
            <div className="flex justify-between">
              <span className="font-medium">{h.puntaje} pts</span>
              <span className="text-slate-400">{h.docente}</span>
            </div>
            {h.comentario && <p className="text-slate-600 mt-1 italic">"{h.comentario}"</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Paso 15.7: Integrar PanelCalibracion en el formulario**

Modificar `src/components/correcciones/FormularioCorreccion.tsx` para agregar el panel lateral.

Buscar la sección de ítems de rúbrica y reemplazarla con un layout de dos columnas:

```typescript
// Reemplazar este bloque dentro de FormularioCorreccion:
{tp.rubrica.items.map((item, i) => (
  <ItemRubricaForm
    key={item.id}
    item={item}
    valor={valoresItems[i]}
    onChange={(nuevoValor) => {
      const nuevos = [...valoresItems]
      nuevos[i] = nuevoValor
      setValoresItems(nuevos)
    }}
    readonly={esReadonly}
  />
))}

// Por este bloque con panel lateral:
{tp.rubrica.items.map((item, i) => (
  <div key={item.id} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
    <div className="lg:col-span-2">
      <ItemRubricaForm
        item={item}
        valor={valoresItems[i]}
        onChange={(nuevoValor) => {
          const nuevos = [...valoresItems]
          nuevos[i] = nuevoValor
          setValoresItems(nuevos)
        }}
        readonly={esReadonly}
      />
    </div>
    {item.tipo === 'NUMERICO' && tpId && (
      <div className="bg-slate-50 border rounded-lg p-3">
        <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">
          Calibración
        </p>
        <PanelCalibracion
          itemRubricaId={item.id}
          tpId={tpId}
          puntajeActual={valoresItems[i]?.puntaje ?? null}
        />
      </div>
    )}
  </div>
))}
```

Agregar `tpId` como prop de `FormularioCorreccion` y pasarlo desde la página:

```typescript
// En la interfaz Props de FormularioCorreccion:
interface Props {
  correccion: Correccion
  tp: { ... }   // agregar:
  tpId: string  // <-- nuevo
  alumno: { nombre: string; legajo: string }
  urlMr: string
}
```

Actualizar la página `src/app/(dashboard)/correccion/[id]/page.tsx` para pasar `tpId={entrega.tp.id}`.

- [ ] **Paso 15.8: Commit**

```bash
git add src/ tests/lib/calibracion.test.ts
git commit -m "feat: panel de calibración lateral con historial, promedio y alerta de desvío"
```

---

### Tarea 16: Historial de correcciones con búsqueda

**Files:**
- Create: `src/app/(dashboard)/historial/page.tsx`
- Create: `src/app/api/correcciones/historial/route.ts` (o reusar GET con filtros)

- [ ] **Paso 16.1: Crear API de historial**

Agregar en `src/app/api/correcciones/route.ts` soporte para filtros adicionales de historial. Modificar la función `GET`:

```typescript
// Agregar al GET existente en /api/correcciones/route.ts
// Nuevos query params:
const alumnoId = searchParams.get('alumnoId')
const tpId = searchParams.get('tpId')
const docenteId = searchParams.get('docenteId')
// estado y semana ya existían

const correcciones = await prisma.correccion.findMany({
  where: {
    ...(estado ? { estado: ... } : {}),
    asignacion: {
      archivada: false,
      ...(semana ? { semana: new Date(semana) } : {}),
      ...(docenteId ? { docenteId } : (session.user.rol === 'DOCENTE' ? { docenteId: session.user.id } : {})),
      entrega: {
        ...(alumnoId ? { alumnoId } : {}),
        ...(tpId ? { tpId } : {}),
      },
    },
    // Para docentes, solo ver propias O aprobadas de otros
    ...(session.user.rol === 'DOCENTE' ? {
      OR: [
        { estado: 'APROBADA' },
        { asignacion: { docenteId: session.user.id } },
      ],
    } : {}),
  },
  // ... resto igual
})
```

- [ ] **Paso 16.2: Crear página de historial**

Crear `src/app/(dashboard)/historial/page.tsx`:

```typescript
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { FiltrosHistorial } from '@/components/correcciones/FiltrosHistorial'

export default async function HistorialPage({
  searchParams,
}: {
  searchParams: { alumnoId?: string; tpId?: string; docenteId?: string; estado?: string; semana?: string }
}) {
  const session = await auth()
  if (!session) redirect('/login')

  const [alumnos, tps, docentes] = await Promise.all([
    prisma.alumno.findMany({ orderBy: { nombre: 'asc' }, select: { id: true, nombre: true, legajo: true } }),
    prisma.tP.findMany({ orderBy: { semana: 'desc' }, select: { id: true, titulo: true } }),
    session.user.rol === 'ADMIN'
      ? prisma.usuario.findMany({ orderBy: { nombre: 'asc' }, select: { id: true, nombre: true } })
      : Promise.resolve([]),
  ])

  const filtros: Record<string, string> = {}
  if (searchParams.alumnoId) filtros.alumnoId = searchParams.alumnoId
  if (searchParams.tpId) filtros.tpId = searchParams.tpId
  if (searchParams.docenteId) filtros.docenteId = searchParams.docenteId
  if (searchParams.estado) filtros.estado = searchParams.estado
  if (searchParams.semana) filtros.semana = searchParams.semana
  // Para docentes, agregar restricción automática
  if (session.user.rol === 'DOCENTE' && !filtros.docenteId) {
    filtros.docenteId = 'all' // marcador especial manejado en la API
  }

  const queryString = new URLSearchParams(
    Object.fromEntries(
      Object.entries({ ...filtros, ...(session.user.rol === 'DOCENTE' ? {} : {}) })
        .filter(([, v]) => v && v !== 'all')
    )
  ).toString()

  const correcciones = await fetch(
    `${process.env.NEXTAUTH_URL}/api/correcciones?${queryString}`,
    { headers: { cookie: '' } } // Solo para SSR - usar prisma directamente
  ).then((r) => r.json()).catch(() => [])

  // Alternativa directa con Prisma para SSR:
  const estado = searchParams.estado as 'APROBADA' | 'BORRADOR' | 'PENDIENTE_REVISION' | 'REQUIERE_CAMBIOS' | undefined

  const correccionesList = await prisma.correccion.findMany({
    where: {
      ...(estado ? { estado } : {}),
      ...(session.user.rol === 'DOCENTE'
        ? { OR: [{ estado: 'APROBADA' }, { asignacion: { docenteId: session.user.id } }] }
        : {}),
      asignacion: {
        archivada: false,
        ...(searchParams.semana ? { semana: new Date(searchParams.semana) } : {}),
        ...(searchParams.docenteId && session.user.rol === 'ADMIN' ? { docenteId: searchParams.docenteId } : {}),
        entrega: {
          ...(searchParams.alumnoId ? { alumnoId: searchParams.alumnoId } : {}),
          ...(searchParams.tpId ? { tpId: searchParams.tpId } : {}),
        },
      },
    },
    include: {
      asignacion: {
        include: {
          entrega: { include: { alumno: true, tp: true } },
          docente: { select: { id: true, nombre: true } },
        },
      },
      aprobadaPor: { select: { nombre: true } },
    },
    orderBy: { actualizadaEn: 'desc' },
    take: 100,
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Historial de correcciones</h1>
      <FiltrosHistorial
        alumnos={alumnos}
        tps={tps}
        docentes={docentes}
        esAdmin={session.user.rol === 'ADMIN'}
        filtrosActivos={searchParams}
        correcciones={correccionesList.map((c) => ({
          id: c.id,
          estado: c.estado,
          notaFinal: c.notaFinal ? Number(c.notaFinal) : null,
          actualizadaEn: c.actualizadaEn,
          alumno: c.asignacion.entrega.alumno,
          tp: c.asignacion.entrega.tp,
          docente: c.asignacion.docente,
          aprobadaPor: c.aprobadaPor,
        }))}
      />
    </div>
  )
}
```

Crear `src/components/correcciones/FiltrosHistorial.tsx`:

```typescript
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EstadoBadge } from '@/components/correcciones/EstadoBadge'

interface Props {
  alumnos: Array<{ id: string; nombre: string; legajo: string }>
  tps: Array<{ id: string; titulo: string }>
  docentes: Array<{ id: string; nombre: string }>
  esAdmin: boolean
  filtrosActivos: Record<string, string | undefined>
  correcciones: Array<{
    id: string
    estado: string
    notaFinal: number | null
    actualizadaEn: Date
    alumno: { nombre: string; legajo: string }
    tp: { titulo: string }
    docente: { nombre: string }
    aprobadaPor: { nombre: string } | null
  }>
}

export function FiltrosHistorial({ alumnos, tps, docentes, esAdmin, filtrosActivos, correcciones }: Props) {
  const router = useRouter()

  function actualizarFiltro(clave: string, valor: string) {
    const params = new URLSearchParams(filtrosActivos as Record<string, string>)
    if (valor && valor !== 'todos') {
      params.set(clave, valor)
    } else {
      params.delete(clave)
    }
    router.push(`/historial?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select
          value={filtrosActivos.alumnoId ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('alumnoId', v)}
        >
          <SelectTrigger className="w-48"><SelectValue placeholder="Alumno" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los alumnos</SelectItem>
            {alumnos.map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.nombre} ({a.legajo})</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filtrosActivos.tpId ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('tpId', v)}
        >
          <SelectTrigger className="w-48"><SelectValue placeholder="TP" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los TPs</SelectItem>
            {tps.map((t) => (
              <SelectItem key={t.id} value={t.id}>{t.titulo}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filtrosActivos.estado ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('estado', v)}
        >
          <SelectTrigger className="w-48"><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="BORRADOR">Borrador</SelectItem>
            <SelectItem value="PENDIENTE_REVISION">En revisión</SelectItem>
            <SelectItem value="APROBADA">Aprobada</SelectItem>
            <SelectItem value="REQUIERE_CAMBIOS">Requiere cambios</SelectItem>
          </SelectContent>
        </Select>

        {esAdmin && (
          <Select
            value={filtrosActivos.docenteId ?? 'todos'}
            onValueChange={(v) => actualizarFiltro('docenteId', v)}
          >
            <SelectTrigger className="w-48"><SelectValue placeholder="Docente" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los docentes</SelectItem>
              {docentes.map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Button
          variant="ghost"
          onClick={() => router.push('/historial')}
        >
          Limpiar filtros
        </Button>
      </div>

      <p className="text-sm text-slate-500">{correcciones.length} correcciones</p>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Nota</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {correcciones.map((c) => (
            <TableRow key={c.id}>
              <TableCell>{c.alumno.nombre} ({c.alumno.legajo})</TableCell>
              <TableCell>{c.tp.titulo}</TableCell>
              <TableCell>{c.docente.nombre}</TableCell>
              <TableCell>
                <EstadoBadge estado={c.estado as 'APROBADA' | 'BORRADOR' | 'PENDIENTE_REVISION' | 'REQUIERE_CAMBIOS' | 'PENDIENTE'} />
              </TableCell>
              <TableCell>{c.notaFinal ?? '—'}</TableCell>
              <TableCell>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/correccion/${c.id}`}>Ver</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {correcciones.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                No hay correcciones con esos filtros.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Paso 16.3: Commit**

```bash
git add src/
git commit -m "feat: historial de correcciones con filtros por alumno, TP, docente y estado"
```

---

### Tarea 17: Importación CSV de entregas

**Files:**
- Create: `src/app/api/entregas/importar/route.ts`
- Create: `src/components/admin/ImportarCSV.tsx`
- Modify: `src/app/(dashboard)/admin/entregas/page.tsx`

- [ ] **Paso 17.1: Crear API de importación**

Crear `src/app/api/entregas/importar/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface FilaCSV {
  legajo: string
  tp_id: string
  url_mr: string
}

function parsearCSV(texto: string): FilaCSV[] {
  const lineas = texto.split('\n').filter((l) => l.trim())
  const encabezado = lineas[0].toLowerCase().split(',').map((h) => h.trim())

  const idxLegajo = encabezado.indexOf('legajo')
  const idxTp = encabezado.indexOf('tp_id')
  const idxUrl = encabezado.indexOf('url_mr')

  if (idxLegajo === -1 || idxTp === -1 || idxUrl === -1) {
    throw new Error('El CSV debe tener columnas: legajo, tp_id, url_mr')
  }

  return lineas.slice(1).map((linea) => {
    const celdas = linea.split(',').map((c) => c.trim())
    return {
      legajo: celdas[idxLegajo],
      tp_id: celdas[idxTp],
      url_mr: celdas[idxUrl],
    }
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const formData = await request.formData()
  const archivo = formData.get('archivo') as File

  if (!archivo) {
    return NextResponse.json({ error: 'No se recibió archivo' }, { status: 400 })
  }

  const texto = await archivo.text()
  let filas: FilaCSV[]

  try {
    filas = parsearCSV(texto)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }

  const resultados = []
  const errores = []

  for (const fila of filas) {
    const alumno = await prisma.alumno.findUnique({ where: { legajo: fila.legajo } })
    const tp = await prisma.tP.findUnique({ where: { id: fila.tp_id } })

    if (!alumno) {
      errores.push(`Legajo no encontrado: ${fila.legajo}`)
      continue
    }
    if (!tp) {
      errores.push(`TP no encontrado: ${fila.tp_id}`)
      continue
    }

    try {
      const entrega = await prisma.entrega.create({
        data: {
          alumnoId: alumno.id,
          tpId: tp.id,
          urlMr: fila.url_mr,
        },
      })
      resultados.push(entrega.id)
    } catch {
      errores.push(`Error al crear entrega para ${fila.legajo}`)
    }
  }

  return NextResponse.json({
    creadas: resultados.length,
    errores,
  })
}
```

- [ ] **Paso 17.2: Crear componente ImportarCSV**

Crear `src/components/admin/ImportarCSV.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function ImportarCSV() {
  const router = useRouter()
  const [archivo, setArchivo] = useState<File | null>(null)
  const [resultado, setResultado] = useState<{ creadas: number; errores: string[] } | null>(null)
  const [cargando, setCargando] = useState(false)

  async function importar(e: React.FormEvent) {
    e.preventDefault()
    if (!archivo) return

    setCargando(true)
    setResultado(null)

    const formData = new FormData()
    formData.append('archivo', archivo)

    const res = await fetch('/api/entregas/importar', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json()
    setResultado(data)
    setCargando(false)

    if (data.creadas > 0) router.refresh()
  }

  return (
    <div className="border rounded-lg p-4 space-y-3 max-w-md">
      <h3 className="font-medium">Importar entregas desde CSV</h3>
      <p className="text-sm text-slate-500">
        El CSV debe tener columnas: <code>legajo, tp_id, url_mr</code>
      </p>
      <form onSubmit={importar} className="space-y-3">
        <div>
          <Label>Archivo CSV</Label>
          <Input
            type="file"
            accept=".csv"
            onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
            className="mt-1"
          />
        </div>
        <Button type="submit" disabled={!archivo || cargando}>
          {cargando ? 'Importando...' : 'Importar'}
        </Button>
      </form>

      {resultado && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-green-700">✓ {resultado.creadas} entregas creadas</p>
          {resultado.errores.map((err, i) => (
            <p key={i} className="text-sm text-red-600">✗ {err}</p>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Paso 17.3: Agregar ImportarCSV a la página de entregas**

Modificar `src/app/(dashboard)/admin/entregas/page.tsx` para incluir el componente `ImportarCSV` debajo del título.

- [ ] **Paso 17.4: Commit**

```bash
git add src/
git commit -m "feat: importación de entregas por CSV (legajo, tp_id, url_mr)"
```

---

### Tarea 18: Notificaciones internas (badge)

**Files:**
- Create: `src/app/api/notificaciones/route.ts`
- Modify: `src/components/layout/Navbar.tsx`
- Create: `src/components/layout/BadgeNotificaciones.tsx`

- [ ] **Paso 18.1: Crear API de notificaciones**

Crear `src/app/api/notificaciones/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  // Contar correcciones del usuario en estado REQUIERE_CAMBIOS
  const cantidad = await prisma.correccion.count({
    where: {
      estado: 'REQUIERE_CAMBIOS',
      asignacion: {
        docenteId: session.user.id,
        archivada: false,
      },
    },
  })

  return NextResponse.json({ cantidad })
}
```

- [ ] **Paso 18.2: Crear componente BadgeNotificaciones**

Crear `src/components/layout/BadgeNotificaciones.tsx`:

```typescript
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export function BadgeNotificaciones() {
  const [cantidad, setCantidad] = useState(0)

  useEffect(() => {
    function fetchNotificaciones() {
      fetch('/api/notificaciones')
        .then((r) => r.json())
        .then((data) => setCantidad(data.cantidad ?? 0))
        .catch(() => {})
    }

    fetchNotificaciones()
    // Polling cada 30 segundos
    const intervalo = setInterval(fetchNotificaciones, 30_000)
    return () => clearInterval(intervalo)
  }, [])

  if (cantidad === 0) return null

  return (
    <Link href="/mi-semana" className="relative inline-flex items-center">
      <span className="text-sm text-slate-600">Mi semana</span>
      <span className="absolute -top-1 -right-3 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
        {cantidad > 9 ? '9+' : cantidad}
      </span>
    </Link>
  )
}
```

- [ ] **Paso 18.3: Integrar badge en Navbar**

Modificar `src/components/layout/Navbar.tsx` para reemplazar el link estático de "Mi semana" con el componente `BadgeNotificaciones`:

```typescript
// Reemplazar:
<Link href="/mi-semana" className="text-sm text-slate-600 hover:text-slate-900">
  Mi semana
</Link>

// Por:
<BadgeNotificaciones />
```

- [ ] **Paso 18.4: Commit**

```bash
git add src/
git commit -m "feat: badge de notificaciones en navbar para correcciones que requieren cambios"
```

---

### Tarea 19: Comparación side-by-side en revisión y checkpoint Fase 2

**Files:**
- Create: `src/components/revision/PanelComparacion.tsx`
- Modify: `src/app/(dashboard)/revision/[id]/page.tsx`

- [ ] **Paso 19.1: Crear componente PanelComparacion**

Crear `src/components/revision/PanelComparacion.tsx`:

```typescript
interface ItemComparacion {
  id: string
  notaFinal: number | null
  estado: string
  asignacion: {
    docente: { nombre: string }
    entrega: { alumno: { nombre: string } }
  }
  items: Array<{
    itemRubrica: { titulo: string }
    puntaje: number | null
    valorCualitativo: string | null
  }>
}

interface Props {
  correccionActual: ItemComparacion
  otrasCorrecciones: ItemComparacion[]
}

export function PanelComparacion({ correccionActual, otrasCorrecciones }: Props) {
  if (otrasCorrecciones.length === 0) return null

  return (
    <div className="bg-slate-50 border rounded-lg p-4 space-y-3">
      <h3 className="font-medium text-slate-700">Comparación con otras correcciones del mismo TP</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {otrasCorrecciones.map((otra) => (
          <div key={otra.id} className="bg-white border rounded p-3 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">{otra.asignacion.docente.nombre}</span>
              <span className="text-slate-500">Nota: {otra.notaFinal ?? '—'}</span>
            </div>
            <div className="space-y-1">
              {otra.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs text-slate-600">
                  <span>{item.itemRubrica.titulo}</span>
                  <span>{item.puntaje ?? item.valorCualitativo ?? '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Paso 19.2: Integrar PanelComparacion en la vista de revisión individual**

Modificar `src/app/(dashboard)/revision/[id]/page.tsx` para obtener y mostrar otras correcciones del mismo TP en la misma semana:

```typescript
// Agregar después de obtener la corrección principal:
const otrasCorrecciones = await prisma.correccion.findMany({
  where: {
    id: { not: params.id },
    estado: { in: ['PENDIENTE_REVISION', 'APROBADA'] },
    asignacion: {
      semana: correccion.asignacion.semana,
      archivada: false,
      entrega: { tpId: correccion.asignacion.entrega.tpId },
    },
  },
  include: {
    asignacion: {
      include: {
        docente: { select: { nombre: true } },
        entrega: { include: { alumno: true } },
      },
    },
    items: { include: { itemRubrica: true } },
  },
  take: 4,
})
```

Renderizar `<PanelComparacion>` en el JSX después del formulario de corrección.

- [ ] **Paso 19.3: Verificar Fase 2 completa**

```bash
npm run test:run
npm run build
```

Esperado: todos los tests pasan, build sin errores.

- [ ] **Paso 19.4: Commit de checkpoint**

```bash
git add -A
git commit -m "checkpoint: Fase 2 completa — calibración, historial, CSV, notificaciones, comparación"
```

---

## 🎯 CHECKPOINT FASE 2
**Estado esperado al llegar aquí:**
- ✅ Panel lateral de calibración por ítem (historial + promedio + alerta suave)
- ✅ Historial de correcciones con búsqueda y filtros
- ✅ Importación de entregas por CSV
- ✅ Badge de notificaciones para correcciones que requieren cambios
- ✅ Comparación side-by-side en tablero de revisión
- ✅ Todos los tests pasando
- ✅ Build sin errores

**Para retomar aquí:** `git log` → encontrar commit "checkpoint: Fase 2 completa"

---

## ═══════════════════════════════════════
## FASE 3 — MEJORAS OPERATIVAS (Tareas 20–23)
## ═══════════════════════════════════════

---

### Tarea 20: Dashboard de métricas

**Files:**
- Create: `src/app/api/metricas/route.ts`
- Modify: `src/app/(dashboard)/admin/page.tsx`

- [ ] **Paso 20.1: Crear API de métricas**

Crear `src/app/api/metricas/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const tpId = searchParams.get('tpId')
  const semana = searchParams.get('semana')

  const filtroAsignacion = {
    archivada: false,
    ...(semana ? { semana: new Date(semana) } : {}),
    ...(tpId ? { entrega: { tpId } } : {}),
  }

  // Correcciones aprobadas con nota
  const correccionesAprobadas = await prisma.correccion.findMany({
    where: {
      estado: 'APROBADA',
      notaFinal: { not: null },
      asignacion: filtroAsignacion,
    },
    select: {
      notaFinal: true,
      creadaEn: true,
      aprobadaEn: true,
      asignacion: {
        select: {
          entrega: { select: { tpId: true, tp: { select: { titulo: true } } } },
          docenteId: true,
        },
      },
    },
  })

  const notas = correccionesAprobadas.map((c) => Number(c.notaFinal))
  const promedio = notas.length > 0 ? notas.reduce((a, b) => a + b, 0) / notas.length : null

  // Tiempos promedio desde creación hasta aprobación
  const tiemposProm = correccionesAprobadas
    .filter((c) => c.aprobadaEn)
    .map((c) => {
      const diff = new Date(c.aprobadaEn!).getTime() - new Date(c.creadaEn).getTime()
      return diff / (1000 * 60 * 60) // en horas
    })

  const tiempoPromedio =
    tiemposProm.length > 0
      ? Math.round(tiemposProm.reduce((a, b) => a + b, 0) / tiemposProm.length)
      : null

  // Distribución por rango de notas
  const distribucion = {
    'Desaprobado (0-5.9)': notas.filter((n) => n < 6).length,
    'Aprobado (6-6.9)': notas.filter((n) => n >= 6 && n < 7).length,
    'Bien (7-7.9)': notas.filter((n) => n >= 7 && n < 8).length,
    'Muy bien (8-8.9)': notas.filter((n) => n >= 8 && n < 9).length,
    'Excelente (9-10)': notas.filter((n) => n >= 9).length,
  }

  const [totalEntregas, pendientesRevision, requierenCambios] = await Promise.all([
    prisma.asignacion.count({ where: { ...filtroAsignacion } }),
    prisma.correccion.count({ where: { estado: 'PENDIENTE_REVISION', asignacion: filtroAsignacion } }),
    prisma.correccion.count({ where: { estado: 'REQUIERE_CAMBIOS', asignacion: filtroAsignacion } }),
  ])

  return NextResponse.json({
    totalEntregas,
    totalAprobadas: correccionesAprobadas.length,
    pendientesRevision,
    requierenCambios,
    tasaAprobacion: totalEntregas > 0 ? Math.round((correccionesAprobadas.length / totalEntregas) * 100) : 0,
    notaPromedio: promedio !== null ? Math.round(promedio * 100) / 100 : null,
    tiempoPromedioHoras: tiempoPromedio,
    distribucionNotas: distribucion,
  })
}
```

- [ ] **Paso 20.2: Expandir dashboard de admin con métricas avanzadas**

Modificar `src/app/(dashboard)/admin/page.tsx` para:

1. Agregar selector de semana/TP para filtrar métricas.
2. Consumir `/api/metricas` con `fetch()`.
3. Mostrar tarjetas con: tasa de aprobación, nota promedio, tiempo promedio de corrección.
4. Mostrar distribución de notas como tabla simple.

```typescript
// Reemplazar contenido de AdminPage con versión expandida:
import { prisma } from '@/lib/prisma'
import { MetricasDashboard } from '@/components/admin/MetricasDashboard'

export default async function AdminPage() {
  const [tps, semanas] = await Promise.all([
    prisma.tP.findMany({ select: { id: true, titulo: true }, orderBy: { semana: 'desc' } }),
    prisma.semanaRevision.findMany({ select: { semana: true }, orderBy: { semana: 'desc' }, take: 10 }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard de métricas</h1>
      <MetricasDashboard tps={tps} semanas={semanas.map((s) => s.semana)} />
    </div>
  )
}
```

Crear `src/components/admin/MetricasDashboard.tsx`:

```typescript
'use client'

import { useEffect, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface Metricas {
  totalEntregas: number
  totalAprobadas: number
  pendientesRevision: number
  requierenCambios: number
  tasaAprobacion: number
  notaPromedio: number | null
  tiempoPromedioHoras: number | null
  distribucionNotas: Record<string, number>
}

interface Props {
  tps: Array<{ id: string; titulo: string }>
  semanas: Date[]
}

export function MetricasDashboard({ tps, semanas }: Props) {
  const [tpId, setTpId] = useState('')
  const [semana, setSemana] = useState('')
  const [metricas, setMetricas] = useState<Metricas | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    const params = new URLSearchParams()
    if (tpId) params.set('tpId', tpId)
    if (semana) params.set('semana', semana)
    fetch(`/api/metricas?${params.toString()}`)
      .then((r) => r.json())
      .then(setMetricas)
      .finally(() => setCargando(false))
  }, [tpId, semana])

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div>
          <Label>TP</Label>
          <Select value={tpId} onValueChange={setTpId}>
            <SelectTrigger className="mt-1 w-48"><SelectValue placeholder="Todos los TPs" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos los TPs</SelectItem>
              {tps.map((t) => <SelectItem key={t.id} value={t.id}>{t.titulo}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Semana</Label>
          <Select value={semana} onValueChange={setSemana}>
            <SelectTrigger className="mt-1 w-48"><SelectValue placeholder="Todas las semanas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas las semanas</SelectItem>
              {semanas.map((s, i) => (
                <SelectItem key={i} value={new Date(s).toISOString().split('T')[0]}>
                  {new Date(s).toLocaleDateString('es-AR')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {cargando ? (
        <p className="text-slate-500">Cargando métricas...</p>
      ) : metricas ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total entregas', valor: metricas.totalEntregas },
              { label: 'Aprobadas', valor: metricas.totalAprobadas },
              { label: 'Tasa de aprobación', valor: `${metricas.tasaAprobacion}%` },
              { label: 'Nota promedio', valor: metricas.notaPromedio ?? '—' },
            ].map((m) => (
              <div key={m.label} className="bg-white border rounded-lg p-4">
                <p className="text-sm text-slate-500">{m.label}</p>
                <p className="text-2xl font-bold">{m.valor}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-medium mb-3">Distribución de notas</h3>
            <div className="space-y-2">
              {Object.entries(metricas.distribucionNotas).map(([rango, cantidad]) => (
                <div key={rango} className="flex justify-between text-sm">
                  <span className="text-slate-600">{rango}</span>
                  <span className="font-medium">{cantidad}</span>
                </div>
              ))}
            </div>
          </div>

          {metricas.tiempoPromedioHoras !== null && (
            <div className="bg-white border rounded-lg p-4">
              <p className="text-sm text-slate-500">Tiempo promedio de corrección</p>
              <p className="text-xl font-bold">{metricas.tiempoPromedioHoras}h</p>
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
```

- [ ] **Paso 20.3: Commit**

```bash
git add src/
git commit -m "feat: dashboard de métricas (tasa aprobación, nota promedio, distribución, tiempo)"
```

---

### Tarea 21: Exportación CSV de notas

**Files:**
- Create: `src/app/api/exportar/notas/route.ts`
- Modify: `src/app/(dashboard)/admin/page.tsx` (agregar botones de exportación)

- [ ] **Paso 21.1: Crear API de exportación**

Crear `src/app/api/exportar/notas/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const tpId = searchParams.get('tpId')
  const semana = searchParams.get('semana')

  const correcciones = await prisma.correccion.findMany({
    where: {
      estado: 'APROBADA',
      asignacion: {
        archivada: false,
        ...(semana ? { semana: new Date(semana) } : {}),
        ...(tpId ? { entrega: { tpId } } : {}),
      },
    },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: true,
            },
          },
          docente: { select: { nombre: true } },
        },
      },
      aprobadaPor: { select: { nombre: true } },
    },
    orderBy: { aprobadaEn: 'desc' },
  })

  const filas = [
    ['Legajo', 'Alumno', 'TP', 'Semana', 'Nota Final', 'Docente Corrector', 'Aprobada Por', 'Fecha Aprobación'],
    ...correcciones.map((c) => [
      c.asignacion.entrega.alumno.legajo,
      c.asignacion.entrega.alumno.nombre,
      c.asignacion.entrega.tp.titulo,
      new Date(c.asignacion.semana).toLocaleDateString('es-AR'),
      c.notaFinal !== null ? Number(c.notaFinal).toString() : '',
      c.asignacion.docente.nombre,
      c.aprobadaPor?.nombre ?? '',
      c.aprobadaEn ? new Date(c.aprobadaEn).toLocaleDateString('es-AR') : '',
    ]),
  ]

  const csv = filas.map((fila) => fila.map((celda) => `"${celda}"`).join(',')).join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="notas_${new Date().toISOString().split('T')[0]}.csv"`,
    },
  })
}
```

- [ ] **Paso 21.2: Agregar botones de exportación al dashboard**

Agregar en `src/components/admin/MetricasDashboard.tsx` un botón de descarga de CSV:

```typescript
// Dentro del JSX de MetricasDashboard, después de los filtros:
<div className="flex gap-2">
  <a
    href={`/api/exportar/notas?${tpId ? `tpId=${tpId}` : ''}${semana ? `&semana=${semana}` : ''}`}
    className="inline-flex items-center px-3 py-2 text-sm border rounded hover:bg-slate-50"
    download
  >
    Exportar notas CSV
  </a>
</div>
```

- [ ] **Paso 21.3: Commit**

```bash
git add src/
git commit -m "feat: exportación de notas aprobadas en CSV con filtros por TP y semana"
```

---

### Tarea 22: Configuración de umbral de alerta desde admin

**Files:**
- Create: `src/app/api/configuracion/route.ts` (simple key-value store en DB o env)
- Modify: `prisma/schema.prisma` (agregar modelo Configuracion)
- Modify: `src/app/api/calibracion/route.ts` (leer umbral de BD)
- Modify: `src/components/admin/GestionRevisores.tsx` (agregar sección de configuración)

- [ ] **Paso 22.1: Agregar modelo Configuracion al schema**

Agregar en `prisma/schema.prisma`:

```prisma
model Configuracion {
  clave       String @id
  valor       String
  actualizadaEn DateTime @updatedAt @map("actualizada_en")

  @@map("configuracion")
}
```

Migrar:

```bash
npx prisma migrate dev --name add_configuracion
```

- [ ] **Paso 22.2: Crear API de configuración**

Crear `src/app/api/configuracion/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const config = await prisma.configuracion.findMany()
  const mapa = Object.fromEntries(config.map((c) => [c.clave, c.valor]))

  return NextResponse.json({
    umbralDesvioCalibacion: Number(mapa['umbral_desvio_calibracion'] ?? 2),
  })
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()

  if (body.umbralDesvioCalibacion !== undefined) {
    await prisma.configuracion.upsert({
      where: { clave: 'umbral_desvio_calibracion' },
      update: { valor: String(body.umbralDesvioCalibacion) },
      create: { clave: 'umbral_desvio_calibracion', valor: String(body.umbralDesvioCalibacion) },
    })
  }

  return NextResponse.json({ ok: true })
}
```

- [ ] **Paso 22.3: Actualizar PanelCalibracion para leer umbral de la API**

Modificar `src/components/correcciones/PanelCalibracion.tsx` para obtener el umbral de `/api/configuracion` al montar:

```typescript
// En el useEffect inicial de PanelCalibracion:
useEffect(() => {
  Promise.all([
    fetch(`/api/calibracion?itemRubricaId=${itemRubricaId}&tpId=${tpId}`).then((r) => r.json()),
    fetch('/api/configuracion').then((r) => r.json()),
  ]).then(([datosResp, config]) => {
    setDatos(datosResp)
    if (config.umbralDesvioCalibacion !== undefined) {
      setUmbralEfectivo(config.umbralDesvioCalibacion)
    }
  }).finally(() => setCargando(false))
}, [itemRubricaId, tpId])
```

Agregar `umbralEfectivo` como estado en el componente y usar en lugar de la prop `umbral`.

- [ ] **Paso 22.4: Agregar UI de configuración en admin**

Crear `src/components/admin/ConfiguracionPanel.tsx`:

```typescript
'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function ConfiguracionPanel() {
  const [umbral, setUmbral] = useState<string>('2')
  const [guardado, setGuardado] = useState(false)

  useEffect(() => {
    fetch('/api/configuracion')
      .then((r) => r.json())
      .then((c) => setUmbral(String(c.umbralDesvioCalibacion ?? 2)))
  }, [])

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/configuracion', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ umbralDesvioCalibacion: Number(umbral) }),
    })
    setGuardado(true)
    setTimeout(() => setGuardado(false), 2000)
  }

  return (
    <div className="border rounded-lg p-4 max-w-sm space-y-3">
      <h3 className="font-medium">Configuración de calibración</h3>
      <form onSubmit={guardar} className="space-y-3">
        <div>
          <Label>Umbral de alerta de desvío (puntos)</Label>
          <Input
            type="number"
            min={0.5}
            max={10}
            step={0.5}
            value={umbral}
            onChange={(e) => setUmbral(e.target.value)}
            className="mt-1 w-24"
          />
          <p className="text-xs text-slate-500 mt-1">
            Si el puntaje ingresado difiere del promedio en más de este valor, se muestra una alerta.
          </p>
        </div>
        <Button type="submit" size="sm">
          {guardado ? '✓ Guardado' : 'Guardar'}
        </Button>
      </form>
    </div>
  )
}
```

Agregar `ConfiguracionPanel` en la página de revisores o en una nueva pestaña de configuración en el admin.

- [ ] **Paso 22.5: Commit**

```bash
git add prisma/ src/
git commit -m "feat: configuración de umbral de calibración desde panel admin, persiste en BD"
```

---

### Tarea 23: Audit log por corrección y checkpoint final

**Files:**
- Modify: `src/app/(dashboard)/correccion/[id]/page.tsx` (mostrar audit log si hay)
- Create: `src/components/correcciones/AuditLog.tsx`

- [ ] **Paso 23.1: Crear componente AuditLog**

Crear `src/components/correcciones/AuditLog.tsx`:

```typescript
interface Entrada {
  id: string
  accion: string
  detalle: string | null
  usuarioId: string | null
  creadoEn: Date
}

interface Props {
  entradas: Entrada[]
}

const ETIQUETAS: Record<string, string> = {
  creada: 'Corrección creada',
  guardado_borrador: 'Guardado como borrador',
  enviada_a_revision: 'Enviada a revisión',
  aprobada: 'Aprobada',
  requiere_cambios: 'Revisor solicitó cambios',
  reenviada_a_revision: 'Reenviada a revisión',
}

export function AuditLog({ entradas }: Props) {
  if (entradas.length === 0) return null

  return (
    <div className="space-y-2">
      <h3 className="font-medium text-slate-700 text-sm">Historial de cambios</h3>
      <div className="space-y-1">
        {entradas.map((e) => (
          <div key={e.id} className="flex gap-3 text-xs text-slate-600">
            <span className="text-slate-400 shrink-0">
              {new Date(e.creadoEn).toLocaleDateString('es-AR', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
              })}
            </span>
            <span>
              {ETIQUETAS[e.accion] ?? e.accion}
              {e.detalle && <span className="text-slate-500 ml-1">— {e.detalle}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Paso 23.2: Mostrar AuditLog en página de corrección**

Modificar `src/app/(dashboard)/correccion/[id]/page.tsx` para renderizar el componente al final de la página:

```typescript
// Agregar debajo del FormularioCorreccion:
<div className="mt-6 pt-6 border-t">
  <AuditLog
    entradas={correccion.auditLog.map((a) => ({
      id: a.id,
      accion: a.accion,
      detalle: a.detalle,
      usuarioId: a.usuarioId,
      creadoEn: a.creadoEn,
    }))}
  />
</div>
```

- [ ] **Paso 23.3: Verificación final completa**

```bash
npm run test:run
```

Esperado: todos los tests pasan (calculos, markdown, calibracion, permisos).

```bash
npm run build
```

Esperado: `✓ Compiled successfully` sin errores de TypeScript.

- [ ] **Paso 23.4: Smoke test del flujo completo Fase 3**

1. Admin → Dashboard → ver métricas con datos reales de prueba.
2. Admin → exportar CSV → verificar que descarga un archivo válido.
3. Admin → configurar umbral de 1.5 puntos → volver al formulario de corrección → verificar alerta.
4. Abrir corrección aprobada → verificar audit log con todas las transiciones de estado.

- [ ] **Paso 23.5: Commit final**

```bash
git add -A
git commit -m "checkpoint: Fase 3 completa — métricas, exportación CSV, configuración, audit log"
```

---

## 🎯 CHECKPOINT FASE 3 (COMPLETO)
**Estado esperado al llegar aquí:**
- ✅ Dashboard de métricas (tasa aprobación, nota promedio, distribución, tiempo)
- ✅ Exportación CSV de notas por TP o semana
- ✅ Umbral de alerta de inconsistencia configurable desde admin
- ✅ Audit log básico por corrección (historial de cambios)
- ✅ Todos los tests unitarios pasando
- ✅ Build de producción sin errores
- ✅ Smoke test del flujo completo superado

---

## Notas para retomar trabajo

### Estado del proyecto por fase

Si necesitás retomar el trabajo, ejecutar:

```bash
git log --oneline | grep "checkpoint"
```

Esto muestra los commits de checkpoint disponibles. Cada uno tiene el estado completo de la app hasta ese punto.

### Tests como documentación viva

```bash
npm run test:run -- --reporter=verbose
```

Los tests en `tests/lib/` documentan el comportamiento esperado de la lógica de negocio.

### Verificar que el sistema está funcional

```bash
# 1. Base de datos sincronizada
npx prisma db push

# 2. Datos de prueba
npx prisma db seed

# 3. Tests
npm run test:run

# 4. Build
npm run build

# 5. Dev server
npm run dev
```

### Variables de entorno requeridas

```bash
DATABASE_URL=postgresql://...
AUTH_SECRET=...  # openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
```

### Credenciales de seed

- Admin: `admin@plataforma.edu` / `admin123`

---

## Self-Review

**Cobertura del spec:**
- ✅ Autenticación (email/password, roles, sesión)
- ✅ ABM Usuarios, TPs, Rúbricas, Alumnos, Entregas, Asignaciones
- ✅ Formulario de corrección con ítems de rúbrica (numérico y cualitativo)
- ✅ Cálculo automático de nota (numérica, cualitativa, mixta)
- ✅ Máquina de estados completa (borrador → revisión → aprobada/cambios)
- ✅ Tablero de revisión semanal con aprobación individual y en bloque
- ✅ Generación y copia de texto Markdown para GitLab
- ✅ Panel de calibración (historial, promedio, alerta suave no bloqueante)
- ✅ Historial con filtros (alumno, docente, TP, semana, estado)
- ✅ Importación CSV de entregas (legajo, tp_id, url_mr)
- ✅ Notificaciones internas (badge para "requiere cambios")
- ✅ Vista de comparación side-by-side en revisión
- ✅ Dashboard de métricas (tasa, promedio, distribución, tiempo)
- ✅ Exportación CSV de notas
- ✅ Configuración de umbral desde admin
- ✅ Audit log por corrección
- ✅ Reglas de visibilidad (docente ve propias + aprobadas, revisor ve todas en su semana, admin todo)
- ✅ Reasignación archiva corrección anterior en borrador

**Verificación de tipos:** Los tipos en tareas posteriores son consistentes con los definidos en `types/index.ts` y el schema Prisma. Los campos `Decimal` de Prisma se convierten con `Number()` al pasarlos al frontend.

**Alcance:** El plan no implementa nada de la lista "Fuera de Alcance" (GitLab API, acceso alumnos, email, SSO, app móvil, editor de código inline).
