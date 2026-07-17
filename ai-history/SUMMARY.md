# Chat Summary

Brief overview of the Cursor agent session that built the **Ticket Management System**.

**Session ID:** `722aeed6-6eb2-4fe6-a7fc-d089616b983c`  
**Project:** `ticket-management-system/` (Next.js frontend + NestJS/MongoDB API monorepo)  
**Last updated:** 2026-07-17

---

## What was built

A full-stack support ticket application where internal users can create, view, update, search, filter, comment on, and progress tickets through a strict lifecycle.

### Stack
- **Frontend:** Next.js 15, React 19, Tailwind CSS, TypeScript
- **Backend:** NestJS, Mongoose, MongoDB Atlas
- **Structure:** npm workspaces monorepo (`ticket-management-api` nested inside frontend repo)

### Core features delivered
| Feature | Details |
|--------|---------|
| **Users** | CRUD API; roles (admin, agent, user); used in ticket/comment dropdowns |
| **Tickets** | Create, list, detail view, update (title, description, priority, assignee) |
| **Comments** | Add and list comments per ticket |
| **Search & filter** | Keyword search + status filter with URL sync |
| **Status state machine** | `Open → In Progress → Resolved → Closed`; cancel paths from Open/In Progress |
| **Validation** | Backend DTO validation + structured UI error states |
| **Tests** | 84 backend unit tests (Jest) + 35 frontend unit tests (Vitest) |

---

## Session timeline (high level)

1. **Scaffold** — Created Next.js homepage for Ticket Management System
2. **Backend** — Added NestJS API with User, Ticket, Comment entities
3. **Monorepo** — Moved API inside frontend repo as a single workspace
4. **MongoDB** — Connected to Atlas; fixed env loading and auth issues
5. **Frontend features** — Ticket create/list, detail page, CORS/proxy setup
6. **Status & comments** — State machine enforcement + comment UI
7. **Search/filter** — Backend query builder + dashboard filters
8. **Validation** — `class-validator` pipes + form field errors in UI
9. **UX fixes** — Empty default user on create; null-safe ticket detail; capitalized dropdown labels
10. **State machine hardening** — Structured backend rejection errors + clear frontend handling
11. **Testing** — Full unit test coverage across API and frontend libs/components
12. **Prompt history** — Exported chat transcripts to `.cursor-prompt-history/`

---

## Key technical decisions

- **Status changes** only via `PATCH /tickets/:id/status` — not through general ticket updates
- **Invalid transitions** return structured `400` with `INVALID_STATUS_TRANSITION` error code
- **CORS** handled via Next.js rewrite proxy (`/api` → `http://localhost:3002`)
- **Data persistence** via MongoDB Atlas (survives restarts)
- **Terminal states:** `closed` and `cancelled` reject all further transitions

---

## Issues resolved along the way

- Tailwind v4 native binding (`@tailwindcss/oxide-darwin-x64`)
- MongoDB connecting to `localhost:27017` instead of Atlas (env load order)
- Atlas `bad auth` (credentials / database user setup)
- CORS errors on direct API calls from browser
- Missing `class-validator` dependency
- Runtime crash on ticket detail when `createdBy` was null (deleted user)
- Assignee dropdown not pre-selecting current value

---

## How to run

```bash
npm run dev        # Frontend (port 3000/3001)
npm run dev:api    # Backend (port 3002)
npm run test:all   # All unit tests
```

---

## Files in this folder

| File | Description |
|------|-------------|
| [SUMMARY.md](./SUMMARY.md) | This brief overview |
| [README.md](./README.md) | Export instructions and session links |
| [index.json](./index.json) | Machine-readable session index |
| [722aeed6-.../main-session.md](./722aeed6-6eb2-4fe6-a7fc-d089616b983c/main-session.md) | Full readable transcript |

Refresh everything (including this summary) with:

```bash
npm run export:prompt-history
```
