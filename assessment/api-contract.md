# API Contract

Base URL (dev): `http://localhost:3002`  
Frontend proxy: `/api` → `http://localhost:3002`

---

## Users

### Create User
- **Method:** `POST`
- **Path:** `/users`
- **Purpose:** Create a new internal user

#### Request
```json
{
  "name": "Jane Doe",
  "email": "jane@company.com",
  "role": "agent"
}
```

#### Response `201`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Jane Doe",
  "email": "jane@company.com",
  "role": "agent"
}
```

#### Validation Rules
- `name`: required, 2–100 chars
- `email`: required, valid email
- `role`: optional, one of `admin`, `agent`, `user`

#### Error Responses
- `400` — validation failed with `fieldErrors`

---

### List Users
- **Method:** `GET`
- **Path:** `/users`

#### Response `200`
```json
[
  { "_id": "...", "name": "Jane Doe", "email": "jane@company.com", "role": "agent" }
]
```

---

### Get / Update / Delete User
- **GET** `/users/:id` → `200` user | `404` not found
- **PATCH** `/users/:id` → `200` updated user | `404`
- **DELETE** `/users/:id` → `200` void | `404`

---

## Tickets

### Create Ticket
- **Method:** `POST`
- **Path:** `/tickets`
- **Purpose:** Create ticket (always starts as `open`)

#### Request
```json
{
  "title": "Login page broken",
  "description": "Users cannot sign in after password reset",
  "priority": "high",
  "createdBy": "507f1f77bcf86cd799439011",
  "assignedTo": "507f1f77bcf86cd799439012"
}
```

#### Response `201`
```json
{
  "_id": "...",
  "title": "Login page broken",
  "description": "Users cannot sign in after password reset",
  "priority": "high",
  "status": "open",
  "assignedTo": { "_id": "...", "name": "...", "email": "...", "role": "agent" },
  "createdBy": { "_id": "...", "name": "...", "email": "...", "role": "user" },
  "createdAt": "2026-07-10T00:00:00.000Z",
  "updatedAt": "2026-07-10T00:00:00.000Z"
}
```

#### Validation Rules
- `title`: required, max 200
- `description`: required, min 10
- `createdBy`: required, valid MongoDB ID
- `priority`: optional, enum
- `assignedTo`: optional; empty string skips validation
- `status`: **not accepted** on create

---

### List Tickets
- **Method:** `GET`
- **Path:** `/tickets?search=login&status=open`

#### Response `200`
Array of populated ticket objects, sorted by `updatedAt` desc.

#### Query params
- `search` — optional keyword (title + description, case-insensitive)
- `status` — optional enum filter

---

### Get Ticket
- **Method:** `GET`
- **Path:** `/tickets/:id`
- **Response:** `200` populated ticket | `404`

---

### Update Ticket
- **Method:** `PATCH`
- **Path:** `/tickets/:id`
- **Purpose:** Update fields only (not status)

#### Request
```json
{
  "title": "Updated title",
  "description": "Updated description text",
  "priority": "urgent",
  "assignedTo": ""
}
```

#### Notes
- `assignedTo: ""` clears assignee (sets `null`)
- `status` in body → `400` (forbidden property)

---

### Update Ticket Status
- **Method:** `PATCH`
- **Path:** `/tickets/:id/status`
- **Purpose:** Enforced state machine transition

#### Request
```json
{ "status": "in_progress" }
```

#### Response `200`
Updated populated ticket.

#### Error Responses `400`
```json
{
  "message": "Invalid status transition from \"open\" to \"closed\". Allowed transitions: in progress, cancelled.",
  "errorCode": "INVALID_STATUS_TRANSITION",
  "currentStatus": "open",
  "requestedStatus": "closed",
  "allowedTransitions": ["in_progress", "cancelled"]
}
```

#### Valid transitions
| From | To |
|------|-----|
| open | in_progress, cancelled |
| in_progress | resolved, cancelled |
| resolved | closed |
| closed | _(none — terminal)_ |
| cancelled | _(none — terminal)_ |

---

### Delete Ticket
- **Method:** `DELETE`
- **Path:** `/tickets/:id` → `200` | `404`

---

## Comments

### Create Comment
- **Method:** `POST`
- **Path:** `/comments`

#### Request
```json
{
  "ticketId": "507f1f77bcf86cd799439011",
  "message": "Investigating the auth logs now",
  "createdBy": "507f1f77bcf86cd799439012"
}
```

#### Response `201`
Populated comment with `createdBy` user object.

#### Validation Rules
- `ticketId`, `createdBy`: valid MongoDB IDs
- `message`: 1–2000 chars

---

### List Comments
- **Method:** `GET`
- **Path:** `/comments?ticketId=:id`
- **Response:** `200` array, sorted `createdAt` asc

---

### Get / Update / Delete Comment
- **GET** `/comments/:id` → `200` | `404`
- **PATCH** `/comments/:id` → `200` (message only) | `404`
- **DELETE** `/comments/:id` → `200` | `404`

---

## Global Error Format

### Validation error `400`
```json
{
  "message": "Validation failed",
  "fieldErrors": {
    "title": "Title is required",
    "description": "Description must be at least 10 characters"
  },
  "statusCode": 400
}
```

### Not found `404`
```json
{
  "message": "Ticket not found",
  "statusCode": 404
}
```
