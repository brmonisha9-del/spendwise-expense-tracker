# SpendWise — Personal Expense & Budget Tracker (MERN)

A full-stack personal finance web application built with **MongoDB, Express.js, React.js, Node.js**, and **Tailwind CSS** to track monthly income, expenses, category spending, and budget limits with automatic warning alerts.

---

## Features
- **Income & Expense CRUD:** Add, edit, and delete transactions with title, amount, type (`income` / `expense`), category, date, and optional notes.
- **Type-Matched Categories:** Separate allowed categories for expenses (`Food`, `Transport`, `Rent`, `Utilities`, `Shopping`, `Health`, `Entertainment`, `Other`) and income (`Salary`, `Freelance`, `Investment`, `Gift`, `Other`).
- **Monthly Budget & Alerts:** Set or update a spending limit per month (`YYYY-MM`). Displays a progress bar and automatic alerts:
  - `< 80%` — Safe (green)
  - `80% – 99%` — Warning (amber)
  - `>= 100%` — Budget exceeded alert (red)
- **Monthly Summary Dashboard:** Live totals for income, expenses, net balance, budget remaining, and category-wise expense breakdown.
- **Filter, Search & Sort:** Filter by month, type, category, and keyword search; sort by newest, oldest, highest, or lowest amount.
- **Validation & Error Handling:** Client-side inline form checks, server-side payload validation, Mongoose schema validation, invalid ObjectId handling, and centralized error middleware.

---

## Technologies Used
- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Axios, Lucide Icons
- **Backend:** Node.js, Express 4, Mongoose 8, dotenv, CORS
- **Database:** MongoDB Atlas (Free M0 Cluster)

---

## Architecture & Folder Structure

```text
React (Vite + Tailwind)  -->  Axios REST Client  -->  Express API (Routes/Controllers/Validators)  -->  Mongoose  -->  MongoDB Atlas
```

```text
expense-budget-tracker/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── constants/categories.js
│   │   ├── controllers/
│   │   │   ├── budgetController.js
│   │   │   └── transactionController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/
│   │   │   ├── Budget.js
│   │   │   └── Transaction.js
│   │   ├── routes/
│   │   │   ├── budgetRoutes.js
│   │   │   └── transactionRoutes.js
│   │   ├── utils/validators.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   │   ├── BudgetPanel.jsx
│   │   │   ├── CategoryBreakdown.jsx
│   │   │   ├── SummaryCards.jsx
│   │   │   ├── TransactionForm.jsx
│   │   │   └── TransactionList.jsx
│   │   ├── constants/categories.js
│   │   ├── utils/formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/transactions` | List transactions (`month`, `type`, `category`, `search`, `sort`) |
| `GET` | `/api/transactions/:id` | Get a single transaction by ID |
| `POST` | `/api/transactions` | Create a new transaction |
| `PUT` | `/api/transactions/:id` | Update an existing transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |
| `GET` | `/api/summary?month=YYYY-MM` | Monthly totals, category breakdown, and budget alert status |
| `GET` | `/api/budgets/:month` | Get budget for a month (`YYYY-MM`) |
| `PUT` | `/api/budgets/:month` | Set or update budget for a month (upsert) |

---

## Installation & Execution

### Prerequisites
- Node.js `v18+` (tested on `v24`)
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone <your-public-github-repo-url>
cd expense-budget-tracker
```

### 2. Configure and start the backend
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI (include `/expense_tracker` before `?`).

```bash
npm run dev
```
The API will run at `http://localhost:5000`.

### 3. Configure and start the frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Screenshots / Demonstration

### Dashboard — Safe Budget (`60%`, green)
![Dashboard Safe Budget](./screenshots/01-dashboard-safe.png)

### Budget Warning (`86%`, amber)
![Budget Warning](./screenshots/02-budget-warning.png)

### Budget Exceeded (`106%`, red)
![Budget Exceeded](./screenshots/03-budget-exceeded.png)

### Inline Form Validation Errors
![Validation Errors](./screenshots/04-validation-error.png)

### Mobile Responsive View & Category Breakdown (`390×844`)
![Mobile View and Category Breakdown](./screenshots/05-mobile-view.png)

### Clear Filters Button & Graceful Backend Error Banner
![Clear Filters and Graceful Error Banner](./screenshots/06-clear-filters.png)

## Testing & Known Limitations

Detailed results are recorded in [docs/test-results.md](./docs/test-results.md).

### Verified Workflows (15 / 15 Pass)
- [x] MongoDB Atlas connection and startup DNS fallback (`BUG-01` fixed and verified)
- [x] Health check endpoint (`GET /api/health`)
- [x] Create, update, and delete transactions with live summary recalculation
- [x] Monthly budget alerts at `< 80%` (green), `80–99%` (amber), and `>= 100%` (red) — including unrounded threshold comparison fix (`BUG-02`) and UTC `getCurrentMonth()` consistency fix (`BUG-03`)
- [x] Filter by month, type, category, search keyword (including regex special characters), sort options, and conditional **Clear Filters** reset (`BUG-04` prevented before shipping)
- [x] Client-side inline validation and backend `400`/`404` handling for invalid amounts, mismatched `type`/`category`, invalid month format, and invalid/nonexistent IDs
- [x] Responsive desktop and mobile (`390×844`) layout with zero console errors and graceful server-unreachable banner

### Known Limitations
- Single-user application (no login / JWT authentication yet).
- Currency is currently fixed to INR (`₹`).
- On narrow mobile viewports, the transactions table uses horizontal scrolling rather than stacked cards.
- No CSV export or recurring transaction scheduling yet.

---

## Code0 Usage Experience

Full activity notes are documented in [docs/code0-activity-log.md](./docs/code0-activity-log.md).

### Activity 1: Diagnose & Fix MongoDB Atlas `querySrv ECONNREFUSED` on Windows
- **How Code0 helped:** Diagnosed that Node.js `v24.18.0` defaulted `dns.getServers()` to `127.0.0.1` on Windows and suggested a targeted fallback using `dns.setServers(['8.8.8.8', '1.1.1.1'])` on `querySrv` `ECONNREFUSED` for `mongodb+srv://` URIs in `backend/src/config/db.js`.
- **What I independently verified:** Restarted the backend (`npm run dev`), verified `GET /api/health` returned `{"status":"ok"}`, and ran 10/10 live API CRUD/validation/budget tests against MongoDB Atlas.
- **Final outcome:** Kept and verified (`BUG-01` resolved cleanly).

### Activity 2: Code Graph Visualization & End-to-End Save-Flow Trace
- **How Code0 helped:** CodeZero's local **Graph** tab visualized the architecture (13 nodes, 13 edges) separating `backend/` and `frontend/` modules. Chat also traced the save flow and drafted an activity-log entry before OpenRouter hit its daily free limit (`53/50`).
- **What I independently verified:** Caught two AI inaccuracies before accepting: an outdated date (`2025-01-30` instead of `2026-12-20`) and a write targeting `~/.code0/scratch/...` instead of the local checkout. Checked `git diff` to confirm no unintended changes occurred.
- **Final outcome:** Kept the Graph insight and manually corrected the log with verified dates and paths.

### Activity 3: Read-Only Security & Edge-Case Review
- **How Code0 helped:** Reviewed `budgetController.js`, `validators.js`, and `errorHandler.js` — confirmed `escapeRegex`, parameterized Mongoose queries, null-budget handling, and sanitized `500` responses are safe, while flagging two real edge cases: rounding *before* the 80%/100% threshold check and local-time `getCurrentMonth()` vs UTC query boundaries.
- **What I independently verified:** Read the exact source lines (also noticing minor line-number drift in Code0's notes), fixed both issues, and ran unit tests confirming `79.6%` → `safe`, `80%` → `warning`, `99.5%` → `warning`, `100%` → `exceeded`, plus consistent UTC month ranges.
- **Final outcome:** Fixed both confirmed edge cases (`BUG-02` and `BUG-03`); deferred low-priority hardening ideas.

### Activity 4: Add Conditional "Clear Filters" Button (Caught Operator-Precedence Bug)
- **How Code0 helped:** Proposed the Tailwind button styling and reset payload (`{ search: '', type: 'all', category: 'all', sort: 'newest' }`) for `frontend/src/components/TransactionList.jsx`.
- **What I independently verified:** Caught a JavaScript operator-precedence bug in Code0's suggested JSX (`a || b || c || d && <button/>`, where `&&` binds tighter than `||` and would hide the button for `search`, `type`, and `category` filters). Extracted a clean `hasActiveFilters` boolean, placed the button in the Transactions header row, ran `npm run build` (`3.34s`), and verified all 4 filter triggers in the browser (`screenshots/06-clear-filters.png`).
- **Final outcome:** Modified and shipped bug-free (`BUG-04` prevented before committing).
