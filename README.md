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

## Testing & Known Limitations

Detailed results are recorded in [docs/test-results.md](./docs/test-results.md).

### Verified Workflows (14 / 14 Pass)
- [x] MongoDB Atlas connection and startup DNS fallback (`BUG-01` fixed and verified)
- [x] Health check endpoint (`GET /api/health`)
- [x] Create, update, and delete transactions with live summary recalculation
- [x] Monthly budget alerts at `< 80%` (green), `80–99%` (amber), and `>= 100%` (red)
- [x] Filter by month, type, category, search keyword (including regex special characters), and sort options
- [x] Client-side inline validation and backend `400`/`404` handling for invalid amounts, mismatched `type`/`category`, invalid month format, and invalid/nonexistent IDs
- [x] Responsive desktop and mobile (`390×844`) layout with zero console errors

### Known Limitations
- Single-user application (no login / JWT authentication yet).
- Currency is currently fixed to INR (`₹`).
- On narrow mobile viewports, the transactions table uses horizontal scrolling rather than stacked cards.
- No CSV export or recurring transaction scheduling yet.

---

## Code0 Usage Experience
<!-- Replace these placeholders with the 3–5 real development activities you performed in Code0 -->

### Activity 1: <Title>
- **How Code0 helped:** ...
- **What I independently verified:** ...
- **Final outcome:** ...

### Activity 2: <Title>
- **How Code0 helped:** ...
- **What I independently verified:** ...
- **Final outcome:** ...

### Activity 3: <Title>
- **How Code0 helped:** ...
- **What I independently verified:** ...
- **Final outcome:** ...
