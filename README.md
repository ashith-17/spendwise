# Spendwise

A small MERN expense tracker: add, edit, delete and filter expenses, and see spending totals by category.

## Features
- Create, read, update and delete expenses
- Filter by category; live total and per-category breakdown
- API date-range filter (`from` / `to`)
- Server-side validation (title, amount, category, date) with clear error messages
- Handles bad ids, invalid JSON, missing records and an unreachable API

## Tech stack
MongoDB + Mongoose, Express.js, React (Vite), Node.js. Tests: Jest + Supertest + mongodb-memory-server.

## Architecture
```
client (React, Vite)  --/api proxy-->  server (Express)  -->  MongoDB
  App.jsx (state)                        routes/expenses.js (validation + CRUD)
  components/ExpenseForm, ExpenseList    models/Expense.js (schema)
  api.js (fetch wrapper)                 app.js (middleware, error handling)
```

## Setup
Requirements: Node 20.19+ (needed by the test dependencies), MongoDB running locally (or an Atlas URI).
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
Note: the first run downloads a MongoDB binary (about 860 MB) for `mongodb-memory-server`, so it can take several minutes. Later runs take a few seconds. The tests use an in-memory database and never touch your real data.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/expenses?category=&from=&to= | List (newest first). `from` and `to` are `YYYY-MM-DD`; `to` includes the whole day. Invalid dates return 400. If `from` is later than `to`, the result is an empty list. |
| GET | /api/expenses/summary | Total and per-category totals |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete |

Amounts must be a number or a plain decimal string (for example `12.50`) and at least 0.01.

## Testing done
**Automated:** 20 tests in 2 suites (Jest + Supertest), all passing.
- Validation, including rejected amounts (boolean, array, hex string, below 0.01), bad id, unknown route, invalid JSON
- Database-backed CRUD (create, list, category filter, update, delete, 404 for missing ids) against an in-memory MongoDB
- Date-range filter: boundary cases and invalid dates

**Manual (all passed):**
1. Add an expense with valid data: it appears and the total updates
2. Submit with an empty title: error shown, nothing saved
3. Amount 0 or -5: error shown
4. Edit an amount: list and total update
5. Delete an expense: it disappears and the total updates
6. Filter by category: only that category shows
7. "By category" bars match each category
8. Stop the server and add an expense: "Cannot reach the server" banner
9. Restart the server: the banner clears after the next action and the data is still there

I also checked in MongoDB Atlas that the data is saved in the `spendwise.expenses` collection.

## Known limitations
- No user accounts; all expenses are shared
- No pagination
- The date-range filter exists in the API only; the UI has no date controls yet
- Dates are handled in UTC

## Screenshots
![Main page](screenshots/main.png)
![Validation error](screenshots/validation-error.png)
![Edit mode](screenshots/edit.png)
![Atlas collection](screenshots/atlas.png)

## AI development experience (Code0)
I used the Code0 VS Code extension on three tasks. For each one I checked the result myself instead of relying on its summary.

**Warm-up: explaining the code.** I asked Code0 to explain `routes/expenses.js`. Its answer matched the code, but it first searched in the wrong places (including a different repository) before finding the file.

**1. Reviewing and fixing amount validation**
- *Asked:* to review `validate()` for edge cases without changing code.
- *Result:* a long list. Some items were real (`Number()` accepts `true`, `[5]` and `"0x10"`, and amounts below the schema minimum of 0.01 were accepted). Others were wrong or irrelevant, such as a `validate(null)` crash that can't happen over HTTP.
- *Verified myself:* with curl, `amount: true` was saved as 1 and `amount: 0.001` returned a 500 instead of a 400. I wrote four failing tests first (4 failed, 6 passed).
- *Fix:* I asked Code0 to make those tests pass by tightening `validate()`. I read the diff before committing. It only touched `validate()`, but it also added a null-body guard I had not asked for, which I kept because it is harmless.
- *Outcome:* 10/10 tests passing, and the API returns a clear 400 for these inputs.

**2. Database-backed tests**
- *Asked:* for CRUD tests using `mongodb-memory-server`, without changing `src/`.
- *Result:* Code0 reported the suite as passing, but my own run failed 4 tests. The first run has to download about 860 MB of MongoDB, which exceeded Jest's 5-second timeout.
- *Verified myself:* I re-ran it with a long timeout (it passed after the download, 196 s), checked `git status` (nothing in `src/` changed), and confirmed the tests use the in-memory database instead of my Atlas URI. I then asked Code0 to add 404 tests, a category-filter test and a 60-second `beforeAll` timeout.
- *Outcome:* 17/17 tests passing in about 4 s after the download.

**3. Date-range filter**
- *Asked:* for `from`/`to` query parameters on `GET /api/expenses`, with the whole day included for `to`, a 400 for invalid dates, and tests.
- *Verified myself:* I read the diff and confirmed that `to` is implemented as "before the next day at 00:00 UTC". I tested by hand with curl: `from=banana` and `from=2026-02-30` return 400, and a same-day range returns the expenses from that day. I read the new tests and checked that they cover the day boundaries and invalid dates.
- *Outcome:* 20/20 tests passing. The UI does not use the filter yet.