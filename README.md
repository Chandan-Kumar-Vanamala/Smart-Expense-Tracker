# 💰 Smart Expense Tracker

A full-stack expense tracking application built with **React + TypeScript** (frontend) and **Spring Boot + Java** (backend). Track daily spending, set budgets, manage recurring subscriptions, view analytics, and import/export data via CSV.

---

## ✨ Features

### Core
- **Add, Edit & Delete Expenses** — Log expenses with description, amount, category, and date
- **Category Filtering** — Filter transactions by category (Food, Transport, Groceries, Utilities, Entertainment, Other)
- **Future Date Validation** — Prevents logging expenses with future dates (both client & server side)

### Budgeting
- **Monthly Budget Limits** — Set per-category monthly spending limits
- **Budget vs Actual** — Color-coded progress bars showing budget utilization
  - 🟢 Green: Under 75%
  - 🟡 Yellow: 75–100%
  - 🔴 Red: Over budget

### Recurring Expenses & Subscriptions
- **Subscription Manager** — Track recurring bills (Netflix, rent, utilities, etc.)
- **Pause / Resume** — Toggle subscriptions on/off without deleting
- **Auto-Generate** — Generate expense entries for active subscriptions due today
- **Monthly Total** — See total cost of all active subscriptions

### Analytics
- **Category Pie Chart** — Visual breakdown of spending by category
- **Monthly Spending Trends** — Bar chart of monthly totals over time
- **Daily Spending** — Line chart of daily spending for the current month
- **Top 5 Expenses** — Ranked list of biggest individual expenses

### Data Management
- **CSV Export** — Download all expenses as a CSV file
- **CSV Import** — Bulk-import expenses from CSV (supports multiple date formats)
- **Inline Editing** — Edit expenses, budgets, and subscriptions directly in the UI

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Chart.js, Shadcn UI |
| **Backend** | Java 17+, Spring Boot 3, Spring Data JPA |
| **Database** | H2 (in-memory) |
| **Styling** | Tailwind CSS |

---

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (for backend)
- **Node.js 18+** and **npm** (for frontend)

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

The API will start at `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will open at `http://localhost:5173`.

---

## 📡 API Endpoints

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | List all expenses |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/{id}` | Update an expense |
| DELETE | `/api/expenses/{id}` | Delete an expense |
| GET | `/api/expenses/export` | Export all as CSV |
| POST | `/api/expenses/import` | Import from CSV file |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses/stats` | Category totals |
| GET | `/api/expenses/stats/monthly` | Monthly spending |
| GET | `/api/expenses/stats/daily` | Daily spending (this month) |
| GET | `/api/expenses/top?limit=5` | Top N expenses |

### Budgets
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/budgets` | List all budgets |
| POST | `/api/budgets` | Create/update a budget |
| DELETE | `/api/budgets/{id}` | Delete a budget |
| GET | `/api/budgets/comparison` | Budget vs actual spending |

### Recurring Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/recurring` | List all subscriptions |
| POST | `/api/recurring` | Create a subscription |
| PUT | `/api/recurring/{id}` | Update a subscription |
| DELETE | `/api/recurring/{id}` | Delete a subscription |
| PATCH | `/api/recurring/{id}/toggle` | Pause/resume |
| POST | `/api/recurring/generate` | Generate today's expenses |
| GET | `/api/recurring/total` | Monthly total of active subs |

---

## 📁 Project Structure

```
smart-expense-tracker/
├── backend/
│   └── src/main/java/com/example/backend/
│       ├── model/          # JPA entities (Expense, Budget, RecurringExpense)
│       ├── repository/     # Spring Data repositories
│       ├── service/        # Business logic
│       └── controller/     # REST controllers
├── frontend/
│   └── src/
│       ├── components/     # React components
│       │   ├── ExpenseForm.tsx
│       │   ├── ExpenseList.tsx
│       │   ├── ExpenseChart.tsx
│       │   ├── BudgetManager.tsx
│       │   ├── BudgetProgress.tsx
│       │   ├── SubscriptionManager.tsx
│       │   ├── SpendingTrendChart.tsx
│       │   ├── DailySpendingChart.tsx
│       │   ├── TopExpenses.tsx
│       │   └── ExportImport.tsx
│       └── App.tsx         # Main dashboard
└── .gitignore
```

---

## 📋 CSV Format

For importing expenses, use this CSV format:

```csv
Date,Description,Amount,Category
2/12/2026,Groceries,45.99,Food
2026-02-12,Uber ride,15.50,Transport
```

Supported date formats: `M/d/yyyy`, `MM/dd/yyyy`, `yyyy-MM-dd`, `d-M-yyyy`

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
