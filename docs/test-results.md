# Test Results & Bugs — SpendWise (Expense & Budget Tracker)

> **Rules**
> - Never mark a test as `Pass` unless it was actually run and observed in this session; otherwise mark it `Pending`.
> - Never include `.env` contents, MongoDB Atlas URIs, passwords, API keys, or tokens.

## Test Cases

| ID | Area | Scenario | Input / Steps | Expected | Actual | Status |
|---|---|---|---|---|---|---|
| TC-01 | Backend / DB | Start backend server and connect to MongoDB Atlas | Run `npm run dev` in `backend/` | Server connects to MongoDB Atlas and listens on port `5000` | After DNS fallback fix in `backend/src/config/db.js` and fixing Atlas credentials, backend connected to Atlas and listens on port `5000` | Pass |
| TC-02 | API / Health | Health check endpoint responds | `GET /api/health` | `200 OK` with `{ status: "ok", timestamp }` | Returned `{"status":"ok","timestamp":"2026-12-19T19:02:55.134Z"}` | Pass |
| TC-03 | API / Validation | Invalid ObjectId handling | `GET /api/transactions/not-an-id` | `400 Bad Request` | Returned `HTTP 400` | Pass |
| TC-04 | API / Validation | Nonexistent valid ObjectId handling | `GET /api/transactions/507f1f77bcf86cd799439011` | `404 Not Found` | Returned `HTTP 404` | Pass |
| TC-05 | API / Validation | Reject negative transaction amount | `POST /api/transactions` with `amount: -50` | `400 Bad Request` | Returned `HTTP 400` | Pass |
| TC-06 | API / Validation | Reject mismatched `type` and `category` | `POST /api/transactions` with `type: "income"`, `category: "Rent"` | `400 Bad Request` | Returned `HTTP 400` | Pass |
| TC-07 | API / Validation | Reject invalid month query format | `GET /api/summary?month=2026-13` | `400 Bad Request` | Returned `HTTP 400` | Pass |
| TC-08 | API / Security | Regex special characters in search query | `GET /api/transactions?search=.*+?` | Safe `200 OK` (no regex crash/ReDoS) | Returned `200 OK` with `count=0` | Pass |
| TC-09 | API / CRUD & Budget | Create income/expense & trigger 80% warning alert | `POST` ₹10,000 income + ₹8,000 expense in `2099-01`, `PUT /api/budgets/2099-01` `{ limit: 10000 }`, `GET /api/summary?month=2099-01` | `budget.status = "warning"`, `usedPercent = 80` | Returned `status=warning`, `pct=80` | Pass |
| TC-10 | API / CRUD & Budget | Update expense & trigger 120% exceeded alert | `PUT /api/transactions/:id` to `amount: 12000`, `GET /api/summary?month=2099-01` | `budget.status = "exceeded"`, `remaining = -2000` | Returned `status=exceeded`, `rem=-2000` | Pass |
| TC-11 | API / CRUD | Delete transactions & verify summary recalculates | `DELETE /api/transactions/:id` for both test docs (temporary `2099-01` budget also cleaned up) | `transactionCount = 0`, `totalExpenses = 0` | Returned `count=0` | Pass |
| TC-12 | UI / Responsive | Desktop & mobile dashboard render without errors | Open `http://localhost:5173` at desktop and `400x741` mobile viewport | Clean layout, ₹0.00 empty state, no error banner or console errors | Verified via screenshots (desktop + `400x741` mobile, clean console) | Pass |
| TC-13 | UI / Budget | Visual safe (`<80%`), warning (`80–99%`), and exceeded (`>=100%`) states in browser | Add demo transactions & ₹25,000 budget in `2026-12` UI and capture screenshots | Green, amber, and red banners render accurately and match KPI cards | Verified: `60%` safe (green, ₹10,000 left), `86%` warning (amber, ₹3,500 left), `106%` exceeded (red, ₹1,500 over) — saved to `screenshots/01–03` | Pass |
| TC-14 | UI / Filters | Inline validation, search, filter, edit cancel, and delete confirm in browser | Submit `"A"` / `0`, search `"Groceries"`, filter `Expenses only` + `Food`, click Delete → `No`, Edit → `Cancel` | Inline errors, accurate filtering, safe cancel/confirm actions | All passed with zero SpendWise console errors — saved `screenshots/04-validation-error.png` and `screenshots/05-mobile-view.png` | Pass |
| TC-15 | UI / Filters | Conditional "Clear Filters" button & reset behavior (+ backend error banner) | Test default hidden state, then trigger via Search (`"Groceries"`), Type, Category, and Sort; click `Clear Filters` each time | Button hidden by default, shown for *any* active filter, resets all 4 filters and hides; graceful banner shown while Atlas IP is disconnected | Verified all 6 checks passed (`screenshots/06-clear-filters.png`) | Pass |

## Bugs Found & Fixed

| Bug ID | Summary | Root Cause | Fix Applied (file) | Verified? |
|---|---|---|---|---|
| BUG-01 | Backend crashed on startup with `querySrv ECONNREFUSED` for MongoDB Atlas SRV hostname | Node.js `v24.18.0` reported `dns.getServers()` as `['127.0.0.1']` on Windows instead of the active Wi-Fi DNS, so SRV lookups failed with `ECONNREFUSED` | Added a fallback in `backend/src/config/db.js` to catch `ECONNREFUSED` on `querySrv` for `mongodb+srv://` URIs, call `dns.setServers(['8.8.8.8', '1.1.1.1'])`, and retry `mongoose.connect(uri)` | Yes — verified live connection & 10/10 API tests pass |
| BUG-02 | Budget alert falsely showed `warning` at `79.6%` and `exceeded` at `99.5%` (still under budget) | `budgetController.js` rounded `budgetUsedPercent` with `Math.round` *before* checking `>= 100` / `>= 80` | Compute `rawUsedPercent = (totalExpenses / budgetLimit) * 100` first and evaluate thresholds against `rawUsedPercent` while still rounding the display value (`backend/src/controllers/budgetController.js`) | Yes — unit-tested `79.6%` (`safe`), `80%` (`warning`), `99.5%` (`warning`), `100%` (`exceeded`) |
| BUG-03 | `getCurrentMonth()` used server local time while `getMonthDateRange()` used UTC boundaries | Calling `getFullYear()` / `getMonth()` could pick the wrong month near midnight in non-UTC timezones | Updated `getCurrentMonth()` in `backend/src/utils/validators.js` to use `getUTCFullYear()` / `getUTCMonth()` | Yes — verified UTC range output via Node |
| BUG-04 *(prevented)* | Code0's suggested `Clear Filters` JSX had an operator-precedence bug (`a \|\| b \|\| c \|\| d && <button/>`) | `&&` binds tighter than `\|\|`, so the button would only appear for `sort` and stay hidden for `search`, `type`, or `category` | Extracted explicit `hasActiveFilters` boolean in `frontend/src/components/TransactionList.jsx` before applying | Yes — verified in browser across all 4 filters (`TC-15`) |
| BUG-05 | Backend failed to reconnect on `2026-12-20` (`Invalid scheme`, then `MongooseServerSelectionError`) | Duplicated `MONGODB_URI=` prefix on line 5 of `backend/.env`, and rotated public IP no longer matched the Auto Setup allowlist | Removed duplicate `MONGODB_URI=` prefix in `backend/.env` (keeping `/expense_tracker?retryWrites=true&w=majority`) and updated Atlas Network Access allowlist (`Active`) for local testing | Yes — connected to `expense_tracker` on Atlas and `GET /api/health` returned `200 OK` (`2026-12-20T09:09:33.944Z`) |
