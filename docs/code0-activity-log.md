# Code0 Activity Log — SpendWise (Expense & Budget Tracker)

This log documents 3–5 meaningful development activities where **Code0** was used during the SpendWise MERN technical assessment.

> **Rules**
> - Only record real inspections, edits, and results.
> - Do not include `.env` contents, MongoDB Atlas URIs, passwords, OTPs, API keys, or tokens.
> - Keep **Independent verification (by me)** as `[PENDING — verify manually]` until verified personally with the exact command/test/check and observed result.

---

## Activity 1: Diagnose and fix MongoDB Atlas `querySrv ECONNREFUSED` on Windows
- **Date:** 2026-12-20
- **Code0 feature / mode / specialist used:** Chat (`OpenRouter · free`) + Diff Review (`Resolved: Accepted`)
- **Goal / Prompt asked:** Diagnose why `backend` failed on startup when connecting to MongoDB Atlas (`querySrv ECONNREFUSED`) on Windows with Node.js `v24.18.0`.
- **Files inspected or changed:** `backend/src/config/db.js` (lines 1–33)
- **How Code0 helped:** Identified that Node.js resolved `dns.getServers()` to `127.0.0.1` instead of the active DNS server, and proposed a targeted fallback catching `ECONNREFUSED` on `querySrv` for `mongodb+srv://` URIs, calling `dns.setServers(['8.8.8.8', '1.1.1.1'])`, and retrying `mongoose.connect(uri)`.
- **Independent verification (by me):** Verified the fix directly by restarting the backend (`npm run dev`), confirming `GET /api/health` returned `{"status":"ok"}`, and running 10/10 live API CRUD/validation/budget tests against MongoDB Atlas (plus confirming cleanup via `connectDB()`).
- **Final outcome:** Kept and verified — resolved `BUG-01` cleanly without altering URI handling or masking unrelated connection errors.
- **Evidence screenshot:** `screenshots/01-code0-db-fix.png` *(optional — add if captured)*

## Activity 2: Code Graph visualization & end-to-end save-flow trace
- **Date:** 2026-12-20
- **Code0 feature / mode / specialist used:** CodeZero **Graph** tab (13 nodes · 13 edges) + Chat (`OpenRouter · free`)
- **Goal / Prompt asked:** Inspect the module dependency graph and trace saving a new expense transaction from `frontend/src/App.jsx` through `api/client.js`, Express routes/controllers, validators, and the Mongoose model.
- **Files inspected or changed:** `frontend/src/App.jsx`, `frontend/src/api/client.js`, `backend/src/routes/transactionRoutes.js`, `backend/src/controllers/transactionController.js`, `backend/src/utils/validators.js`, `backend/src/models/Transaction.js` (read-only)
- **How Code0 helped:** The local **Code Graph** cleanly visualized the separation between blue `backend/` modules and green `frontend/` modules (13 nodes, 13 edges). In Chat, CodeZero initially reported no checked-out repository until indexed, then drafted an entry for `docs/code0-activity-log.md`. During the log-edit attempt, OpenRouter hit its free-tier daily limit (`53 of 50 requests used`).
- **Independent verification (by me):** Caught two AI inaccuracies before accepting: CodeZero wrote an outdated date (`2025-01-30` instead of `2026-12-20`) and attempted writing to its internal scratch folder (`~/.code0/scratch/...`) rather than the local checkout. Confirmed via `git diff` that no unintended edits occurred in the project workspace.
- **Final outcome:** Kept the **Code Graph** insight and corrected the log entry manually with accurate dates and verified paths. Will run Activities 3–4 (Bug Hunter, Security Review / Clear Filters) after the OpenRouter free quota resets.
- **Evidence screenshot:** `screenshots/02-code0-graph.png` *(crop out bottom-right popup before committing)*

## Activity 3: Read-only security & edge-case review of budget, validation, and error handling
- **Date:** 2026-12-20
- **Code0 feature / mode / specialist used:** Chat (`OpenRouter · free`, read-only review)
- **Goal / Prompt asked:** Perform a read-only security and edge-case review of `budgetController.js`, `validators.js`, and `errorHandler.js` covering 80%/100% budget thresholds, rounding, UTC month boundaries, and security risks.
- **Files inspected or changed:** Inspected `backend/src/controllers/budgetController.js`, `backend/src/utils/validators.js`, and `backend/src/middleware/errorHandler.js`. Fixed two confirmed edge cases in `budgetController.js` (lines 98–109) and `validators.js` (lines 22–27).
- **How Code0 helped:** Correctly confirmed `escapeRegex`, Mongoose parameterized queries, null-budget handling, and sanitized 500 responses are safe. Flagged two real edge cases: (1) `Math.round` ran before the 80%/100% status check (causing `79.6%` → `warning` and `99.5%` → `exceeded`), and (2) `getCurrentMonth()` used local time while `getMonthDateRange()` used UTC. Also noted minor findings (log-only stack trace, calendar rollover on `2026-02-30`).
- **Independent verification (by me):** Read exact source lines and spotted minor line-number drift in Code0's notes (`budgetRemaining` was on line 99, not 96). Reproduced both issues by inspection, applied targeted fixes comparing unrounded `rawUsedPercent` and switching `getCurrentMonth()` to `getUTCFullYear()`/`getUTCMonth()`, and verified 4 threshold cases (`79.6%` safe, `80%` warning, `99.5%` warning, `100%` exceeded) plus UTC range output via Node. *(Note: live Atlas re-test currently pending updating the whitelisted IP after IP change.)*
- **Final outcome:** Fixed both confirmed edge cases (`BUG-02` and `BUG-03`); deferred non-critical suggestions (e.g., strict calendar rollover check, custom log sanitization) as documented enhancements.
- **Evidence screenshot:** N/A (read-only chat review + verified test output)

## Activity 4: Add conditional "Clear Filters" button (caught operator-precedence bug)
- **Date:** 2026-12-20
- **Code0 feature / mode / specialist used:** Chat (`OpenRouter · free`)
- **Goal / Prompt asked:** Add a "Clear Filters" button in `frontend/src/components/TransactionList.jsx` that appears only when search, type, category, or sort is non-default and resets all four filters to their defaults.
- **Files inspected or changed:** `frontend/src/components/TransactionList.jsx` (added `hasActiveFilters`, `handleClearFilters`, and conditional button in the Transactions header row)
- **How Code0 helped:** Identified the correct insertion area, Tailwind styling conventions, and reset payload (`{ search: '', type: 'all', category: 'all', sort: 'newest' }`). Its edit tool refused to write directly because paths resolved against `C:\Users\brmon\.code0\scratch`, so it presented the proposed JSX for review.
- **Independent verification (by me):** Caught a **real JavaScript operator-precedence bug** in Code0's proposed JSX: `a || b || c || d && (<button/>)` binds `&&` tighter than `||`, so the button would have stayed hidden whenever `search`, `type`, or `category` was active (only showing for `sort`). Extracted an explicit `hasActiveFilters` boolean and `handleClearFilters` handler, placed the button cleanly in the Transactions header row so the 4-column filter grid stays balanced, verified `npm run build` succeeded (`3.34s`), and verified all 4 filter triggers in the browser.
- **Final outcome:** Modified and applied manually — fixed the precedence bug before it shipped and kept the layout clean.
- **Evidence screenshot:** `screenshots/06-clear-filters.png`
