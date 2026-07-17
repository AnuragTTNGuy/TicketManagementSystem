# Test Strategy

## Test Scope

| Layer | Tool | Count | Location |
|-------|------|-------|----------|
| Backend unit | Jest | 84 | `ticket-management-api/src/**/*.spec.ts` |
| Backend e2e | Jest + Supertest | 4 suites | `ticket-management-api/test/*.e2e-spec.ts` |
| Frontend unit | Vitest | 27 | `src/lib/*.test.ts` |
| Frontend component | Vitest + Testing Library | 8 | `src/components/*.test.tsx` |

**Run all unit tests:** `npm run test:all`

## Unit Tests

### Backend
| Module | What's tested |
|--------|---------------|
| `ticket-state-machine` | Valid/invalid transitions, error messages, no-op rejection |
| `ticket-query` | Filter building, regex escaping, status validation |
| `invalid-status-transition.exception` | Structured error body |
| `tickets.service` | CRUD, assignee nulling, status transitions, not-found |
| `users.service` | CRUD, not-found |
| `comments.service` | CRUD, population, not-found |
| `*.controller` | Delegation to services (mocked) |
| `*.dto` | class-validator rules via `validateDto` helper |
| `validation.pipe` | Field error mapping, unknown property rejection |

### Frontend
| Module | What's tested |
|--------|---------------|
| `api-error` | `ApiError`, `parseApiError`, transition error parsing |
| `api` | Fetch calls, query params, error throwing |
| `ticket-state-machine` | Mirrors backend transition rules |
| `ticket-ui` | `formatLabel`, `getUserId`, `getUserName` |

## Component Tests

| Component | What's tested |
|-----------|---------------|
| `FormError` | Renders alert; hides when empty |
| `FieldError` | Field-level message display |
| `StatusTransitionError` | Rejection message + allowed steps |
| `TicketStatusLifecycle` | Open/closed/cancelled visual states |

## API / Integration Tests

| Suite | What's tested |
|-------|---------------|
| `ticket-status-state-machine.e2e-spec.ts` | Full lifecycle, invalid transitions, bypass prevention, no-op rejection |
| `ticket-search-filter.e2e-spec.ts` | Keyword search, status filter, combined filters |
| `validation.e2e-spec.ts` | Required fields, short description, invalid IDs, unknown properties |
| `app.e2e-spec.ts` | App bootstrap |

**Note:** E2e tests require a running MongoDB connection via `.env`.

## Edge Case Tests

| Edge case | Test location |
|-----------|---------------|
| Open → Closed (invalid) | `ticket-state-machine.spec.ts`, e2e |
| Terminal state rejection | `ticket-state-machine.spec.ts`, e2e |
| No-op Open → Open | e2e `status bypass prevention` |
| Status on create rejected | e2e |
| Status in PATCH rejected | e2e |
| Regex chars in search | `ticket-query.spec.ts` |
| Empty assignee → null | `tickets.service.spec.ts` |
| Deleted user null safety | `ticket-ui.test.ts` (getUserName) |
| Invalid transition UI error | `StatusTransitionError.test.tsx` |

## Tests Not Covered (and why)

| Gap | Reason |
|-----|--------|
| Full browser E2E (Playwright/Cypress) | Out of scope; component tests cover UI logic |
| Authentication flows | No auth implemented |
| Concurrent status updates | Would need load testing setup |
| MongoDB duplicate email index error | Relies on DB constraint; not mocked in unit tests |
| `TicketStatusActions` click integration | Would need full React Query/mock API setup |
| Visual regression | Not required for assessment |
| CI pipeline | Local test scripts provided; CI config left to deployer |
