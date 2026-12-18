# Spendwise

A small MERN expense tracker: add, edit, delete and filter expenses, and see spending totals by category.

## Features
- Create, read, update and delete expenses
- Filter by category; live total and per-category breakdown
- Server-side validation (title, amount > 0, category, date) with clear error messages
- Handles bad ids, invalid JSON, missing records and an unreachable API

## Tech stack
MongoDB + Mongoose, Express.js, React (Vite), Node.js. Tests: Jest + Supertest.

## Architecture
```
client (React, Vite)  --/api proxy-->  server (Express)  -->  MongoDB
  App.jsx (state)                        routes/expenses.js (validation + CRUD)
  components/ExpenseForm, ExpenseList    models/Expense.js (schema)
  api.js (fetch wrapper)                 app.js (middleware, error handling)
```

## Setup
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
# terminal 1
cd server && cp .env.example .env && npm install && npm run dev
# terminal 2
cd client && npm install && npm run dev
```
Open http://localhost:5173.

## Run tests
```bash
cd server && npm test
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/expenses?category= | List (newest first) |
| GET | /api/expenses/summary | Total and per-category totals |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete |

## Testing done
- Automated: validation, bad id, unknown route, invalid JSON (no database needed)
- Manual (add your own results here): create, edit, delete, filter, summary totals update, error banner when the server is stopped

## Known limitations
- No user accounts; all expenses are shared
- No pagination
- Automated tests do not cover database operations

## Screenshots
_Add screenshots or a short demo link here._

## AI development experience (Code0)
_Replace this section with your real experience. Document 3-5 tasks, each with: what you asked Code0, how it helped, what you verified yourself, and the outcome._

1. Task: ...
2. Task: ...
3. Task: ...
