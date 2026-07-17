# Implementation Plan

## Overview

Build the Ticket Management System incrementally: scaffold frontend → add NestJS API → merge into monorepo → connect MongoDB Atlas → implement features in Core order → harden validation and state machine → add tests and documentation.

## Task Breakdown

| Phase | Tasks | Status |
|-------|-------|--------|
| **1. Scaffold** | Next.js app, homepage, Tailwind | ✅ Done |
| **2. Backend entities** | User, Ticket, Comment schemas + CRUD services | ✅ Done |
| **3. Monorepo** | Nest API inside Next repo, npm workspaces | ✅ Done |
| **4. Database** | MongoDB Atlas, env config, Mongoose connection | ✅ Done |
| **5. Ticket CRUD UI** | Create form, list, API client, CORS proxy | ✅ Done |
| **6. Ticket detail** | Detail page, update form, assignee dropdown | ✅ Done |
| **7. Status + comments** | State machine service, status actions, comments UI | ✅ Done |
| **8. Search/filter** | Backend query builder, filters, URL sync | ✅ Done |
| **9. Validation** | DTOs, ValidationPipe, FormError components | ✅ Done |
| **10. State machine hardening** | Structured errors, lifecycle UI, client guards | ✅ Done |
| **11. UX polish** | Empty dropdown defaults, title case labels, null safety | ✅ Done |
| **12. Testing** | Jest + Vitest suites, e2e specs | ✅ Done |
| **13. Documentation** | Assessment artifacts, AI history export | ✅ Done |

## Milestones

1. **M1 — Runnable app** (homepage + API health)
2. **M2 — Persisted CRUD** (MongoDB + create/list tickets)
3. **M3 — Full ticket lifecycle** (detail, update, status, comments)
4. **M4 — Core complete** (search, validation, state machine enforcement)
5. **M5 — Assessment ready** (tests green, docs complete)

## AI Usage Plan

| Phase | AI role | Human role |
|-------|---------|------------|
| Scaffolding | Generate project structure matching reference repo | Review folder layout, approve stack |
| Backend | Generate modules, DTOs, services from entity spec | Verify state machine rules match requirements |
| Debugging | Diagnose env/CORS/auth errors from terminal output | Validate fixes against real Atlas credentials |
| Frontend | Build forms, API client, error components | Test UX flows manually |
| Testing | Generate unit test suites | Run tests, fix flaky mocks |
| Documentation | Draft assessment artifacts from codebase | Fill in candidate info, review accuracy |

## Risks

| Risk | Impact |
|------|--------|
| MongoDB env not loaded before Mongoose connect | API connects to localhost instead of Atlas |
| Status bypass via create/PATCH | Invalid lifecycle states in database |
| AI generates duplicate state machine logic | Frontend/backend drift |
| No auth layer | Not production-ready for external users |
| E2e tests require live MongoDB | CI setup complexity |

## Mitigation

- Use `ConfigModule.forRoot` + `MongooseModule.forRootAsync` for env load order
- Remove `status` from `CreateTicketDto`; dedicated `PATCH /:id/status` only
- Share transition rules in both codebases; test invalid transitions in e2e
- Document auth as out-of-scope assumption
- Run e2e locally with `.env`; unit tests use mocks
