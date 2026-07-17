# Code Review Notes

## AI-Assisted Review Summary

Used Cursor Agent to review state machine enforcement, validation coverage, and null-safety after each feature phase. AI flagged:
- Status bypass risk via `CreateTicketDto.status` field
- Missing population of `_id` in Mongoose populate selects (dropdown mismatch)
- Duplicated state machine logic between frontend and backend
- `ticket.createdBy.name` without null guard

## My Review Observations

### Strengths
- Clear module separation (users / tickets / comments)
- State machine isolated in pure functions — easy to unit test
- DTO validation consistent across all endpoints
- Frontend API client is thin and typed
- Error format consistent: `{ message, fieldErrors }` for validation; structured body for transitions

### Areas reviewed manually
- Assignee empty string → `null` conversion in `TicketsService.update`
- URL filter sync doesn't cause infinite re-render (300ms debounce)
- `forbidNonWhitelisted` prevents status injection via PATCH body
- Ticket list uses optional chaining; detail page now matches

### Concerns noted (acceptable for scope)
- No authentication — dropdown user selection is trust-based
- No pagination on ticket list
- No soft-delete for users referenced by tickets
- Frontend state machine duplicated from backend (intentional for UX guard)

## Changes Made After Review

| Finding | Change |
|---------|--------|
| Status on create bypass | Removed `status` from `CreateTicketDto` |
| Dropdown ID mismatch | Populate with `_id name email role` explicitly |
| Detail page crash | `getUserName()` / `getUserId()` helpers |
| Weak transition errors | Structured `INVALID_STATUS_TRANSITION` response |
| Default user on create | Empty initial `createdBy` + placeholder option |
| Lowercase dropdown labels | `formatLabel()` with title case |
| Missing test coverage | 119 unit tests added |

## Suggestions Rejected (and why)

| Suggestion | Why rejected |
|------------|--------------|
| Add Redux/Zustand for global state | Local state sufficient for current scope; adds complexity |
| GraphQL instead of REST | REST matches reference project and assessment requirements |
| Shared npm package for state machine | Over-engineering for two-file duplication; tests keep them in sync |
| Auto-select first user in comment form | User explicitly requested empty defaults on create ticket |
| JWT authentication | Out of scope; would delay core feature delivery |
| Delete cascade for users | Not specified; null-safe display is sufficient for now |
