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
<!-- Add 3–5 screenshots in ./screenshots/ and link them here -->
- Dashboard overview (safe / warning / exceeded budget states)
- Add / edit transaction form & validation errors
- Filtering and category breakdown
- Demo video / live URL (optional)

---

## Testing & Known Limitations
<!-- Update this section with the actual tests you ran and bugs you fixed -->

### Tested Workflows
- [ ] Create income and expense transactions & verify persistence after refresh
- [ ] Edit and delete transactions & verify totals/budget update correctly
- [ ] Monthly budget alerts at `< 80%`, `80–99%`, and `>= 100%`
- [ ] Filter by month, type, category, search keyword, and sort options
- [ ] Validation errors for empty title, negative/zero amount, mismatched category/type, and invalid IDs
- [ ] Graceful error banner when backend is stopped

### Known Limitations
- Single-user application (no login / JWT authentication yet).
- Currency is currently fixed to INR (`₹`).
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
