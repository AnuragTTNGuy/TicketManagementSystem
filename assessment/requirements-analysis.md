# Requirement Analysis

## Selected Project Option

**Ticket Management System** — A small application for managing support tickets. Internal users create, update, comment on, search, and progress tickets through a defined lifecycle.

## My Understanding (in your own words)

This is an internal tool for support or operations teams. There is no public signup or authentication layer in scope — users are pre-seeded in the database and selected from dropdowns when creating tickets or comments. The hardest engineering judgment is the **status state machine**: tickets must only move through valid lifecycle transitions, invalid moves must be rejected server-side, and the UI must communicate allowed next steps clearly.

Data must survive application restarts (MongoDB persistence). Search and filter help agents find tickets quickly. Validation and error handling are first-class — bad input is caught at the API and surfaced meaningfully in forms.

## Functional Requirements

### Users
- Create users (name, email, optional role: admin / agent / user)
- List users for dropdown selection in ticket and comment forms

### Tickets
- Create ticket: title, description, priority, created-by user
- List tickets on dashboard
- View ticket detail page (`/tickets/:id`)
- Update ticket fields: title, description, priority, assignee
- Change status **only** through the state machine endpoint
- Search tickets by keyword (title or description)
- Filter tickets by status
- Persist filters in URL query params

### Comments
- Add comment to a ticket (message + author)
- List comments for a ticket (oldest first)

### Status State Machine (Core)
```
Open         → In Progress
In Progress  → Resolved
Resolved     → Closed
Open         → Cancelled
In Progress  → Cancelled
```
- Terminal states: `closed`, `cancelled` — no further transitions

## Non-Functional Requirements

- **Persistence:** All data stored in MongoDB; survives restarts
- **Validation:** Reject invalid input at backend; structured field errors
- **Error UX:** Meaningful form-level and field-level errors in UI
- **Separation of concerns:** Status cannot be changed via general ticket PATCH
- **Testability:** Unit tests for services, state machine, DTOs, and frontend libs
- **Developer experience:** Single-repo monorepo; one `npm install`; clear run scripts

## Assumptions

- No authentication/authorization — user identity is chosen from a dropdown
- Single workspace / single MongoDB database
- API runs locally on port 3002; frontend proxies `/api` to avoid CORS
- Users are created via API or seed script before using ticket forms
- Deleted users may leave orphaned references — UI handles null populated fields gracefully

## Clarifications (questions for a product owner)

1. Should agents be the only assignable users, or can any role be assigned?
2. Can a cancelled ticket ever be reopened, or is cancellation always terminal?
3. Should ticket deletion be exposed in the UI, or API-only?
4. Is there a requirement for audit logs (who changed status and when)?
5. Should search be debounced server-side only, or also client-side for offline drafts?

## Edge Cases

| Scenario | Expected behaviour |
|----------|-------------------|
| Invalid status transition (e.g. Open → Closed) | `400` with structured error; UI shows allowed next steps |
| Same-status transition (Open → Open) | Rejected as no-op |
| Status set on ticket create | Rejected — all tickets start as `open` |
| Status in general PATCH body | Rejected by validation (`forbidNonWhitelisted`) |
| `createdBy` user deleted | Detail page shows "Unknown"; no runtime crash |
| Empty assignee (`""`) | Stored as `null` (unassigned) |
| Search with regex special chars | Escaped in backend query |
| No users in database | Show create-user form instead of create-ticket form |
| Terminal ticket | Hide status action buttons; show explanatory message |
