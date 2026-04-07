# LexClient

SaaS multi-tenant para estudios jurídicos argentinos.

## Qué hace
- Gestión de casos (expedientes) con aislamiento por estudio
- Motor de vencimientos procesales con alertas por WhatsApp
- Roles: owner, abogado, pasante
- Planes: free (5 casos), pro, premium (WhatsApp + storage)

## Stack
- Frontend: Next.js + Zustand + TanStack Query + Axios → Vercel
- Backend: NestJS REST API + Prisma + Supabase → Railway
- Auth: Supabase Auth, JWT validado en NestJS AuthGuard

## Arquitectura frontend (regla principal)
Componente → Hook → (Zustand Store | TanStack Query)
El componente nunca importa stores ni llama a la API directamente.
Ver .cursor/rules/frontend-architecture.mdc para las reglas completas.

## Módulos
- Auth / Sesión: useAuth, useSessionStore, usePermissions
- Casos: useCases, useUIStore (filtros)
- Vencimientos: useDeadlines, useCalendarStore
- Notificaciones: cron job en backend, no tiene estado en frontend
- Billing: webhook Stripe, post-pago sincroniza via GET /auth/me

## Decisiones tomadas
- Sin monorepo: frontend y backend en repos separados
- Sin tRPC: REST API con OpenAPI/Swagger
- Supabase Storage solo accesible via backend (signed URLs), nunca directo desde frontend
- plan_type vive en Studio, no en User