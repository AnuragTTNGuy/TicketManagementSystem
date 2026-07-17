# Acceptance Criteria

## Core

- [x] User can create a user when none exist
- [x] User can create a ticket with title, description, priority, and creator
- [x] Created-by dropdown starts empty (no default selection)
- [x] User can list all tickets on the homepage dashboard
- [x] User can view ticket detail at `/tickets/:id`
- [x] User can update title, description, priority, and assignee on detail page
- [x] User can add comments to a ticket
- [x] User can progress ticket: Open → In Progress → Resolved → Closed
- [x] User can cancel from Open or In Progress
- [x] Terminal tickets (closed, cancelled) show no further status actions
- [x] User can search tickets by keyword
- [x] User can filter tickets by status
- [x] Filters persist in URL (`?search=&status=`)

## Validation

- [x] Backend rejects missing required fields with `fieldErrors` map
- [x] Backend rejects invalid email, MongoDB IDs, enum values
- [x] Backend rejects description shorter than 10 characters
- [x] Backend rejects unknown request properties (`forbidNonWhitelisted`)
- [x] Frontend shows field-level errors next to inputs
- [x] Frontend shows form-level error banner for API failures

## Error Handling

- [x] Invalid status transitions return `400` with `INVALID_STATUS_TRANSITION` code
- [x] Error response includes `currentStatus`, `requestedStatus`, `allowedTransitions`
- [x] Frontend displays structured transition errors with allowed next steps
- [x] Frontend guards transitions client-side before API call
- [x] Stale state reloads ticket after server rejection
- [x] Null/deleted user references do not crash the UI

## Testing

- [x] Backend unit tests: services, controllers, DTOs, state machine, validation pipe
- [x] Backend e2e tests: state machine, search/filter, validation
- [x] Frontend unit tests: api client, error parsing, state machine, UI helpers
- [x] Frontend component tests: FormError, StatusTransitionError, TicketStatusLifecycle
- [x] `npm run test:all` passes (119 unit tests)

## Documentation

- [x] Assessment artifacts in `assessment/`
- [x] AI session history exported to `ai-history/`
- [x] API contract documented
- [x] Test strategy documented
- [x] Setup instructions in `candidate-info.md`
