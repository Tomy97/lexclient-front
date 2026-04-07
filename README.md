# LexClient — Frontend

SaaS multi-tenant para estudios jurídicos argentinos. Gestión de casos, vencimientos procesales y alertas por WhatsApp.

---

## Tecnologías

| Categoría | Tecnología |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Lenguaje | TypeScript (strict) |
| Estado del servidor | [TanStack Query](https://tanstack.com/query) |
| Estado del cliente | [Zustand](https://zustand-demo.pmnd.rs) |
| HTTP Client | [Axios](https://axios-http.com) |
| Autenticación | [Supabase Auth](https://supabase.com/auth) |
| Estilos | [Tailwind CSS](https://tailwindcss.com) |
| Componentes base | [shadcn/ui](https://ui.shadcn.com) |
| Deploy | [Vercel](https://vercel.com) |
| Unit e integración | [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) |
| E2E | [Playwright](https://playwright.dev) |

---

## Instalación

### Requisitos previos

- Node.js 20+
- pnpm

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-org/lexclient-frontend
cd lexclient-frontend

# 2. Instalar dependencias
pnpm install

# 3. Configurar variables de entorno
cp .next-env.d.ts .env.local
```

Completar `.env.local` con los valores correspondientes:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001        # URL del backend NestJS
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

```bash
# 4. Correr en desarrollo
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000).

---

## Estructura del proyecto

```
src/
├── app/                  → Rutas Next.js y layouts únicamente
│   ├── (auth)/           → Rutas públicas (login, invitación)
│   └── (dashboard)/      → Rutas protegidas
├── components/           → Componentes UI puros, sin lógica de negocio
│   ├── auth/
│   ├── cases/
│   ├── deadlines/
│   └── ui/               → Componentes base reutilizables
└── lib/
    ├── api-client.ts     → Instancia única de Axios
    ├── api/              → Módulos de API por dominio
    ├── hooks/            → Custom hooks por dominio
    ├── stores/           → Stores Zustand
    └── types/            → Tipos e interfaces del dominio
```

---

## Arquitectura y buenas prácticas

Este proyecto sigue el patrón **Container/Presentational** modernizado con hooks, también conocido como **Hooks as Containers**. Se basa en el principio de **Separation of Concerns**: cada capa tiene una única responsabilidad y no invade la de las demás.

### El flujo de datos es siempre este

```
Componente (UI)
    ↓
Hook (lógica y orquestación)
    ↓               ↓
Zustand Store    TanStack Query
(estado cliente) (estado servidor → API)
```

### Responsabilidad de cada capa

**Componente** — solo renderiza y maneja eventos. No tiene lógica de negocio, no filtra datos, no evalúa roles ni planes. Consume un hook y muestra lo que recibe.

**Hook** — orquesta el store y la API. Toda la lógica derivada vive acá: filtros, cálculos, flags de permisos, manejo de errores de negocio.

**Store (Zustand)** — solo estado del cliente y acciones puras. Nunca hace fetch ni tiene efectos secundarios. `useSessionStore` es el único store que otros hooks pueden leer entre módulos.

**TanStack Query** — maneja todo lo que viene del servidor. Si el dato está en la base de datos, no está en Zustand.

### Reglas concretas

```typescript
// ✅ Componente consume hook
const { cases, urgentCases, canCreate } = useCases()

// ❌ Componente importa store directamente
const cases = useUIStore(s => s.cases)

// ✅ Lógica derivada en el hook
const { pending, overdue } = useTasks(caseId)

// ❌ Lógica derivada en el componente
const overdue = tasks.filter(t => new Date(t.dueDate) < now)

// ✅ Permisos desde usePermissions
const { canCreateCase } = usePermissions()

// ❌ Lógica de permisos en el componente
if (role === 'admin') { ... }
```

Las reglas completas están en `.cursor/rules/` para que Cursor las aplique automáticamente al generar código.

---

## Testing

### Herramientas

| Tipo | Herramienta | Qué cubre |
|---|---|---|
| Unitario | [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) | Lógica de hooks, acciones de stores, funciones utilitarias |
| Integración | Vitest + Testing Library + [MSW](https://mswjs.io) | Hook + API mockeada, store + hook juntos |
| E2E | [Playwright](https://playwright.dev) | Flujos completos en browser real contra el backend |

---

### Estructura de archivos de test

Los tests viven junto al código que testean, no en una carpeta `__tests__` separada.

```
src/
├── lib/
│   ├── hooks/
│   │   ├── useCases.ts
│   │   ├── useCases.unit.test.ts        → lógica derivada del hook
│   │   └── useCases.integration.test.ts → hook + API mockeada con MSW
│   ├── stores/
│   │   ├── session.store.ts
│   │   └── session.store.unit.test.ts   → acciones y estado del store
│   └── api/
│       ├── cases.api.ts
│       └── cases.api.unit.test.ts       → formato de requests y respuestas
└── components/
    ├── cases/
    │   ├── CaseList.tsx
    │   └── CaseList.unit.test.tsx       → render y eventos del componente
e2e/
├── auth.e2e.ts                          → flujo de login y registro
├── cases.e2e.ts                         → CRUD de casos
└── deadlines.e2e.ts                     → agenda y vencimientos
```

**Convención de nombres:**
- `*.unit.test.ts` — test unitario, sin dependencias externas reales
- `*.integration.test.ts` — test de integración, con MSW para mockear la API
- `*.e2e.ts` — test end-to-end con Playwright

---

### Correr los tests

```bash
# Unitarios e integración — todos
pnpm test

# Unitarios e integración — modo watch (desarrollo)
pnpm test:watch

# Unitarios e integración — con cobertura
pnpm test:coverage

# E2E — todos (requiere servidor corriendo)
pnpm test:e2e

# E2E — modo UI (debug visual)
pnpm test:e2e:ui

# E2E — un archivo específico
pnpm test:e2e e2e/cases.e2e.ts
```

---

### Qué testear en cada capa

#### Tests unitarios — hooks

Los hooks son la capa más importante para testear. Se testea la lógica derivada, no la integración con la API.

```typescript
// src/lib/hooks/useCases.unit.test.ts
import { renderHook } from '@testing-library/react'
import { useCases } from './useCases'

describe('useCases', () => {
  it('urgentCases filtra solo casos con daysUntilDeadline <= 2', () => {
    // Mockear el resultado de TanStack Query con datos controlados
    const cases = [
      { id: '1', daysUntilDeadline: 1 },  // urgente
      { id: '2', daysUntilDeadline: 5 },  // no urgente
      { id: '3', daysUntilDeadline: 2 },  // urgente (límite)
    ]

    // ... setup del mock
    const { result } = renderHook(() => useCases())

    expect(result.current.urgentCases).toHaveLength(2)
    expect(result.current.urgentCases.map(c => c.id)).toEqual(['1', '3'])
  })

  it('isUpgradeRequired es false por defecto', () => {
    const { result } = renderHook(() => useCases())
    expect(result.current.isUpgradeRequired).toBe(false)
  })
})
```

#### Tests unitarios — stores

Se testean las acciones puras del store, no la integración con hooks.

```typescript
// src/lib/stores/session.store.unit.test.ts
import { useSessionStore } from './session.store'

describe('useSessionStore', () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, role: null, plan: null })
  })

  it('setSession popula todos los campos correctamente', () => {
    const user = { id: '1', email: 'a@b.com', firmId: 'studio-1' }
    useSessionStore.getState().setSession(user, 'abogado', 'pro')

    const state = useSessionStore.getState()
    expect(state.user).toEqual(user)
    expect(state.role).toBe('abogado')
    expect(state.plan).toBe('pro')
    expect(state.firmId).toBe('studio-1')
  })

  it('clearSession limpia todos los campos', () => {
    useSessionStore.getState().setSession({ id: '1', firmId: 'x' }, 'admin', 'free')
    useSessionStore.getState().clearSession()

    const state = useSessionStore.getState()
    expect(state.user).toBeNull()
    expect(state.role).toBeNull()
    expect(state.plan).toBeNull()
  })
})
```

#### Tests de integración — hook + API mockeada

Se usa MSW para interceptar los requests reales y devolver datos controlados.

```typescript
// src/lib/hooks/useCases.integration.test.ts
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { createWrapper } from '@/lib/test-utils'
import { useCases } from './useCases'

const server = setupServer(
  http.get('/cases', () => {
    return HttpResponse.json([
      { id: '1', title: 'Caso López', status: 'active', daysUntilDeadline: 1 },
      { id: '2', title: 'Caso García', status: 'active', daysUntilDeadline: 10 },
    ])
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('useCases — integración', () => {
  it('fetcha los casos y expone urgentCases calculados', async () => {
    const { result } = renderHook(() => useCases(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.cases).toHaveLength(2)
    expect(result.current.urgentCases).toHaveLength(1)
    expect(result.current.urgentCases[0].id).toBe('1')
  })

  it('isUpgradeRequired pasa a true con error UPGRADE_REQUIRED', async () => {
    server.use(
      http.post('/cases', () =>
        HttpResponse.json({ code: 'UPGRADE_REQUIRED' }, { status: 403 })
      )
    )

    const { result } = renderHook(() => useCases(), { wrapper: createWrapper() })
    await act(async () => { result.current.createCase({ title: 'Nuevo' }) })

    await waitFor(() => expect(result.current.isUpgradeRequired).toBe(true))
  })
})
```

#### Tests E2E — flujos completos

Los tests E2E corren contra el browser real. Testean flujos completos de usuario, no unidades aisladas.

```typescript
// e2e/cases.e2e.ts
import { test, expect } from '@playwright/test'

test.describe('Gestión de casos', () => {
  test.beforeEach(async ({ page }) => {
    // Login antes de cada test
    await page.goto('/login')
    await page.fill('[name="email"]', 'abogado@estudio.com')
    await page.fill('[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/cases')
  })

  test('abogado puede crear un caso nuevo', async ({ page }) => {
    await page.click('[data-testid="new-case-button"]')
    await page.fill('[name="title"]', 'Caso de prueba E2E')
    await page.click('[type="submit"]')

    await expect(page.locator('text=Caso de prueba E2E')).toBeVisible()
  })

  test('usuario Free ve modal de upgrade al llegar al límite', async ({ page }) => {
    // Asumir que el usuario Free ya tiene 5 casos (seed en el backend de test)
    await page.click('[data-testid="new-case-button"]')

    await expect(page.locator('[data-testid="upgrade-modal"]')).toBeVisible()
  })

  test('pasante solo ve sus casos asignados', async ({ page }) => {
    // Login como pasante
    await page.goto('/login')
    await page.fill('[name="email"]', 'pasante@estudio.com')
    // ...

    const cases = page.locator('[data-testid="case-card"]')
    const count = await cases.count()
    // Verificar que son menos que el total del estudio
    expect(count).toBeLessThan(10)
  })
})
```

---

### Atributos data-testid

Los componentes exponen `data-testid` para que Playwright pueda encontrar elementos sin depender de clases CSS o texto visible.

```typescript
// ✅ Usar data-testid para elementos interactivos en tests E2E
<Button data-testid="new-case-button">Nuevo caso</Button>
<Modal data-testid="upgrade-modal">...</Modal>
<div data-testid="case-card">...</div>

// ❌ No usar clases CSS o texto para seleccionar en Playwright
await page.click('.btn-primary')          // frágil, cambia con estilos
await page.click('text=Nuevo caso')       // frágil, cambia con i18n
```

---

## Variables de entorno

| Variable | Descripción | Requerida |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base del backend NestJS | Sí |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase | Sí |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase | Sí |
| `PLAYWRIGHT_BASE_URL` | URL base para tests E2E (default: http://localhost:3000) | Solo E2E |

> El proyecto de Supabase de desarrollo y el de producción son distintos. Nunca usar las credenciales de producción en local.