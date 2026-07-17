# Candidate Information

| Field | Value |
|-------|-------|
| **Name** | _[Your name]_ |
| **Role** | _[Target role]_ |
| **Primary Technology Stack** | Next.js 15, React 19, TypeScript, NestJS, MongoDB (Mongoose) |
| **Primary AI Tool Used** | Cursor (Agent mode) |
| **Project Option Selected** | Ticket Management System |
| **Assessment Start Date** | 2026-07-10 |
| **Submission Date** | _[Submission date]_ |

## Project Summary

Built a full-stack **Ticket Management System** for internal support workflows. Users create, list, search, filter, update, comment on, and progress tickets through a defined lifecycle. The app is a monorepo with a Next.js frontend and a NestJS REST API backed by MongoDB Atlas.

Key deliverables include enforced status state machine transitions, backend validation with meaningful UI error states, keyword search, status filtering with URL persistence, and 119 automated unit tests (84 backend + 35 frontend).

## Tools Used

| Tool | Purpose |
|------|---------|
| **Cursor** | Scaffolding, feature implementation, debugging, test generation, documentation |
| **Next.js 15** | Frontend app router, API proxy rewrites |
| **NestJS 11** | REST API, modules, validation pipes |
| **MongoDB Atlas** | Persistent document storage |
| **Mongoose** | ODM, schema definitions, population |
| **class-validator / class-transformer** | DTO validation |
| **Jest** | Backend unit + e2e tests |
| **Vitest + Testing Library** | Frontend unit + component tests |
| **Tailwind CSS v4** | UI styling |

## Setup Summary

```bash
# Clone / open project
cd ticket-management-system

# Install dependencies (monorepo root)
npm install

# Configure API environment
# ticket-management-api/.env
# MONGO_USERNAME, MONGO_PASSWORD, MONGO_HOST, MONGO_DATABASE, PORT=3002

# Configure frontend proxy
# .env.local → NEXT_PUBLIC_API_URL=/api

# Run
npm run dev        # Frontend → http://localhost:3000
npm run dev:api    # Backend  → http://localhost:3002

# Test
npm run test:all   # 119 unit tests
npm run test:e2e --workspace=ticket-management-api  # Integration tests
```
