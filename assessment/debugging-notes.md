# Debugging Notes

## Issue 1: Tailwind CSS native binding missing

### Problem
Next.js dev server failed with `@tailwindcss/oxide` native module not found on macOS.

### How I Investigated
Checked terminal output from `npm run dev`; error referenced missing platform-specific `@tailwindcss/oxide-darwin-x64` package.

### How AI Helped
Identified Tailwind v4's optional platform binding and suggested installing the correct native package for the OS/Node version.

### What I Validated
Re-ran `npm run dev` after install; homepage rendered with Tailwind styles applied.

### Final Fix
```bash
npm install -D @tailwindcss/oxide-darwin-x64
```

---

## Issue 2: MongoDB connecting to localhost instead of Atlas

### Problem
API logged `ECONNREFUSED localhost:27017` despite `.env` containing Atlas credentials.

### How I Investigated
Compared `app.module.ts` with `travel-list-api` reference project. Checked load order of `ConfigModule` vs `MongooseModule.forRoot()`.

### How AI Helped
Traced that `MONGO_URI` was read before `.env` loaded, defaulting to localhost. Suggested `MongooseModule.forRootAsync` with `ConfigService` and split env vars.

### What I Validated
Confirmed `.env` values present; restarted API; connection log showed Atlas host instead of localhost.

### Final Fix
```typescript
// app.module.ts
ConfigModule.forRoot({ envFilePath: '.env' }),
MongooseModule.forRootAsync({
  useFactory: (config: ConfigService) => ({
    uri: buildMongoUri(config),
  }),
  inject: [ConfigService],
}),
```

---

## Issue 3: MongoDB Atlas `bad auth`

### Problem
After fixing localhost issue, connection reached Atlas but failed authentication.

### How I Investigated
Verified Database Access user in Atlas console. Checked username/password format in `.env` (special characters URL-encoded). Confirmed user had `readWriteAnyDatabase` role.

### How AI Helped
Explained SCRAM auth requirements, password encoding, and difference between Atlas Database User vs cluster connection string placeholders.

### What I Validated
Created new Atlas user; updated `.env`; API started without auth errors.

### Final Fix
New Atlas database user with correct credentials in split env vars (`MONGO_USERNAME`, `MONGO_PASSWORD`, `MONGO_HOST`, `MONGO_DATABASE`).

---

## Issue 4: CORS errors on API calls

### Problem
Browser blocked `fetch('http://localhost:3002/users')` from `localhost:3000`.

### How I Investigated
Checked Network tab — CORS preflight failure. Reviewed NestJS `main.ts` CORS config vs Next.js origin.

### How AI Helped
Proposed Next.js rewrite proxy so frontend calls `/api/*` same-origin, avoiding CORS entirely. Also enabled CORS on NestJS as fallback.

### What I Validated
`next.config.ts` rewrite + `NEXT_PUBLIC_API_URL=/api`; users loaded without CORS errors.

### Final Fix
```typescript
// next.config.ts
{ source: "/api/:path*", destination: "http://localhost:3002/:path*" }
```

---

## Issue 5: `class-validator` module not found

### Problem
API crashed on startup after adding validation pipe.

### How I Investigated
Terminal stack trace pointed to missing `class-validator` in API workspace `node_modules`.

### How AI Helped
Identified dependency was in `package.json` but not installed after monorepo merge; suggested `npm install` at root.

### What I Validated
`npm install` at monorepo root; API started; validation errors returned correctly.

### Final Fix
```bash
npm install  # at ticket-management-system root
```

---

## Issue 6: Ticket detail crash — `Cannot read properties of null (reading 'name')`

### Problem
`/tickets/:id` threw runtime error when ticket creator user was deleted from database.

### How I Investigated
Stack trace pointed to `ticket.createdBy.name` in `TicketDetailView`. Checked API response — Mongoose populate returns `null` for deleted refs.

### How AI Helped
Added `getUserName()` helper with null fallback; fixed assignee dropdown with `getUserId()` handling both populated objects and raw IDs.

### What I Validated
Opened ticket with deleted creator; page rendered "Unknown" instead of crashing. Assignee dropdown pre-selected correctly.

### Final Fix
```typescript
// ticket-ui.ts
export function getUserName(user) {
  if (!user || typeof user === "string") return "Unknown";
  return user.name;
}
```

---

## Issue 7: Invalid status transition UX

### Problem
Requirement called for clear rejection of invalid transitions on both backend and frontend.

### How I Investigated
Reviewed existing `canTransition` in service; tested Open → Closed via API; checked frontend only showed valid buttons but didn't handle server rejection gracefully.

### How AI Helped
Designed structured `INVALID_STATUS_TRANSITION` error body; built `StatusTransitionError` component; added client-side guard and ticket reload on stale state.

### What I Validated
E2e tests for all invalid paths; manual UI test showing allowed next steps in error banner.

### Final Fix
`createInvalidStatusTransitionException()` + `StatusTransitionError` + `TicketStatusLifecycle` components.
