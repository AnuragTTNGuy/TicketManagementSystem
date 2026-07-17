# Reflection

## What I Built

A production-shaped internal ticket management app with:
- Next.js dashboard for creating, searching, filtering, and listing tickets
- Ticket detail page with field updates, status lifecycle actions, and comments
- NestJS REST API with MongoDB Atlas persistence
- Enforced status state machine with structured error responses
- Full validation pipeline and meaningful UI error states
- 119 unit tests and 4 e2e test suites

## How I Used AI (across the lifecycle)

| Phase | AI usage |
|-------|----------|
| **Requirements** | Clarified entity relationships and state machine rules from business context |
| **Scaffolding** | Generated Next.js + NestJS project structure from reference repo |
| **Implementation** | Built modules, DTOs, components, API client iteratively via agent prompts |
| **Debugging** | Pasted terminal errors; AI diagnosed env, CORS, auth, and null reference issues |
| **Testing** | Generated Jest/Vitest suites for services, DTOs, libs, and components |
| **Documentation** | Drafted assessment artifacts and API contract from codebase |
| **History** | Exported Cursor transcripts to `ai-history/` for traceability |

## What AI Helped With Most

1. **Rapid scaffolding** — monorepo setup, module boilerplate, DTO decorators
2. **Debugging integration issues** — MongoDB env load order, CORS proxy pattern
3. **State machine hardening** — structured errors, e2e test matrix for invalid transitions
4. **Test generation** — Mongoose mock patterns, Vitest config, component test setup
5. **Documentation** — turning implemented code into assessment-ready artifacts

## What AI Got Wrong

| Mistake | How I caught it |
|---------|-----------------|
| Default `createdBy` to first user | User reported unwanted default; fixed to empty |
| `ticket.createdBy.name` without null check | Runtime crash on deleted user; added safe helpers |
| Assumed populate always includes `_id` | Assignee dropdown didn't pre-select; fixed populate select |
| Initial CORS-only fix insufficient | Still had cross-origin issues; switched to Next.js proxy |
| Backend `create()` didn't populate refs | List/detail showed raw IDs; added post-create populate |

## How I Validated AI Output

- Ran `npm run dev` and `npm run dev:api` after each feature
- Manually tested create → list → detail → status change → comment flow
- Ran `npm run test:all` — fixed failing mocks until 119 tests green
- Ran e2e suites against live MongoDB for state machine and validation
- Compared frontend transition rules against backend `ticket-state-machine.spec.ts`
- Reviewed generated code for scope creep and removed unnecessary abstractions

## What I Would Improve Next

1. **Authentication** — JWT or session-based auth; role-based access (only agents assignable)
2. **Pagination** — ticket list grows unbounded
3. **Audit trail** — log status changes with timestamp and actor
4. **Shared state machine package** — single source of truth for frontend + backend
5. **Playwright E2E** — full browser tests for critical user journeys
6. **CI pipeline** — GitHub Actions running unit + e2e on PR
7. **README overhaul** — replace default create-next-app README with project-specific docs

## Reusable Workflow (prompts, rules, specs, templates)

### Effective prompt patterns
- **"Just like @reference-project/"** — anchors AI to existing conventions
- **Paste terminal error with `@terminals/file.txt`** — fastest debugging path
- **"Invalid transitions must be rejected by backend and handled clearly in frontend"** — signals engineering judgment requirement
- **"Follow existing patterns; minimal diff"** — prevents over-engineering

### Artifacts to reuse
- `assessment/` templates for future projects
- `scripts/export-prompt-history.mjs` for AI session traceability
- `ticket-management-api/src/test/validate-dto.ts` — DTO test helper
- `ticket-management-api/src/test/mongoose.mock.ts` — service test chains

### Rules that helped
- Validate AI output with tests, not just manual click-through
- Keep status changes on a dedicated endpoint
- Export prompt history for assessment evidence
