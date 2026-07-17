# Design Notes

## Architecture Overview (frontend, backend, database)

```
┌─────────────────────────────────────────────────────────┐
│  Browser (localhost:3000)                               │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Next.js 15 App Router                            │  │
│  │  - / (dashboard)                                  │  │
│  │  - /tickets/[id] (detail)                         │  │
│  │  - /api/* → rewrite → localhost:3002               │  │
│  └───────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP /api/*
┌──────────────────────────▼──────────────────────────────┐
│  NestJS API (localhost:3002)                            │
│  ┌─────────┐  ┌──────────┐  ┌───────────┐               │
│  │ Users   │  │ Tickets  │  │ Comments  │               │
│  │ Module  │  │ Module   │  │ Module    │               │
│  └────┬────┘  └────┬─────┘  └─────┬─────┘               │
│       └────────────┼──────────────┘                     │
│                    │ Mongoose ODM                       │
└────────────────────┼────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  MongoDB Atlas                                          │
│  Collections: users, tickets, comments                  │
└─────────────────────────────────────────────────────────┘
```

**Monorepo layout:** `ticket-management-system/` (root) with `ticket-management-api/` as npm workspace.

## Frontend Design

| Area | Approach |
|------|----------|
| **Routing** | App Router — `page.tsx` (dashboard), `tickets/[id]/page.tsx` (detail) |
| **State** | Local `useState` + `useEffect`; no global store |
| **API layer** | `src/lib/api.ts` — typed fetch wrapper |
| **Errors** | `ApiError` class + `parseApiError` + `FormError` / `FieldError` components |
| **State machine UI** | `TicketStatusActions`, `TicketStatusLifecycle`, `StatusTransitionError` |
| **Filters** | `TicketFilters` + URL sync via `useSearchParams` / `router.replace` |
| **Styling** | Tailwind CSS v4; priority/status badge colour maps in `ticket-ui.ts` |

### Key components
- `TicketsDashboard` — orchestrates users, tickets, filters
- `CreateTicketForm` / `CreateUserForm`
- `TicketList` / `TicketDetailView`
- `TicketStatusActions` / `TicketComments`

## Backend Design

| Area | Approach |
|------|----------|
| **Framework** | NestJS modules per entity (users, tickets, comments) |
| **Validation** | Global `ValidationPipe` with `whitelist` + `forbidNonWhitelisted` |
| **DTOs** | `class-validator` decorators per endpoint |
| **State machine** | Pure functions in `ticket-state-machine.ts`; enforced in `TicketsService.updateStatus` |
| **Invalid transitions** | `createInvalidStatusTransitionException` → structured `400` body |
| **Population** | Mongoose `.populate()` for `createdBy`, `assignedTo` on ticket reads |
| **Search** | `buildTicketFilter()` — regex on title/description, exact status match |

### Status change isolation
- `PATCH /tickets/:id` — title, description, priority, assignee only
- `PATCH /tickets/:id/status` — status only, with state machine check

## Database Design

### `users`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | PK |
| `name` | string | required |
| `email` | string | required, unique |
| `role` | enum | `admin`, `agent`, `user` (default: user) |

### `tickets`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | PK |
| `title` | string | required, max 200 |
| `description` | string | required, min 10 |
| `priority` | enum | low, medium, high, urgent |
| `status` | enum | default: open |
| `assignedTo` | ObjectId → User | optional |
| `createdBy` | ObjectId → User | required |
| `createdAt` / `updatedAt` | Date | timestamps |

### `comments`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | PK |
| `ticketId` | ObjectId → Ticket | required |
| `message` | string | required, max 2000 |
| `createdBy` | ObjectId → User | required |
| `createdAt` | Date | timestamp |

## Validation Strategy

1. **Request ingress** — NestJS `ValidationPipe` transforms and validates DTOs
2. **Structured errors** — `{ message: "Validation failed", fieldErrors: { field: "..." } }`
3. **Frontend parsing** — `parseApiError` extracts message and field map
4. **UI display** — `FieldError` per input; `FormError` for banner
5. **Business rules** — State machine in service layer (not just DTO)

## Error Handling Strategy

| Layer | Mechanism |
|-------|-----------|
| Validation | `400` + `fieldErrors` |
| Not found | `404` NestJS `NotFoundException` |
| Invalid transition | `400` + `INVALID_STATUS_TRANSITION` + allowed list |
| Frontend guard | `canTransition()` check before API call |
| Stale UI | Reload ticket on server rejection |
| Null refs | `getUserName()` / optional chaining for deleted users |

## Testing Strategy Link

See [test-strategy.md](./test-strategy.md) for full breakdown.

**Quick summary:** 84 Jest unit tests (API) + 35 Vitest tests (frontend) + 4 e2e suites (state machine, search, validation, app).
