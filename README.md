# Expense Tracker & Budgeting Web Application

A free, secure, full-stack web application for personal financial management — built as a final-year Computer Science project. It enables users to track income and expenses, create customisable budgets with real-time threshold alerts, and visualise spending patterns through interactive charts.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Requirements](#system-requirements)
3. [Technology Stack & Justification](#technology-stack--justification)
4. [Setup Instructions](#setup-instructions)
5. [Environment Variables](#environment-variables)
6. [API Endpoints](#api-endpoints)
7. [Project Structure](#project-structure)
8. [Key Features](#key-features)
9. [Academic Context](#academic-context)

---

## Project Overview

This system addresses five core problems identified in Chapter One:

| Problem | Solution Implemented |
|---|---|
| Lack of accessible free tools | Fully free, no subscription required |
| No real-time budget alerts | Automated 80% / 100% threshold alerts |
| Poor spending visualisation | Pie chart, bar chart, and line graph dashboards |
| Rigid budget frameworks | Customisable categories + weekly/monthly periods |
| Weak security in free tools | bcrypt, JWT, helmet, parameterised queries |

---

## System Requirements

| Requirement | Minimum Version |
|---|---|
| Node.js | 18.x LTS or higher |
| npm | 9.x or higher |
| MySQL | 8.0 or higher |
| Browser | Chrome 110+, Firefox 110+, Safari 16+, Edge 110+ |
| RAM | 512 MB (development), 1 GB (production) |
| Disk Space | 500 MB (including node_modules) |

---

## Technology Stack & Justification

### Backend

#### Node.js + Express.js
**Why chosen:** Node.js uses a non-blocking, event-driven I/O model that handles concurrent requests efficiently — ideal for a financial application where multiple users may submit transactions simultaneously. Express.js is a minimal, unopinionated framework that supports clean RESTful API design through the MVC pattern mandated in Chapter Three. Obi and Chukwu (2023) demonstrated that Node.js/Express.js supports up to 500 concurrent users with sub-1.2s response times, validating its suitability for this project's performance NFR.

#### MySQL 8.0 + Sequelize ORM
**Why chosen:** MySQL was selected over NoSQL alternatives (such as MongoDB) because financial data demands relational integrity — transactions must reliably reference users and categories, budgets must reference categories, and alerts must reference budgets. MySQL's ACID compliance (Atomicity, Consistency, Isolation, Durability) guarantees that no partial financial records are ever written. Sequelize ORM provides parameterised queries by default, preventing SQL injection attacks — a critical OWASP Top 10 concern for systems handling financial data (Tufail et al., 2021). The 7-table schema (USERS, TRANSACTIONS, BUDGETS, CATEGORIES, ALERTS, REPORTS, SESSIONS) mirrors the ER diagram specified in Chapter Three.

#### bcryptjs
**Why chosen:** bcrypt was mandated in Functional Requirement FR14 (cost factor ≥ 10). It uses adaptive hashing with salt rounds, meaning the computation time can be increased as hardware improves — making brute-force attacks progressively harder. Alternative algorithms (MD5, SHA-256) are unsuitable for password storage as they are too fast to compute and lack built-in salting.

#### JSON Web Tokens (jsonwebtoken)
**Why chosen:** JWTs enable stateless authentication at the API layer — the server does not need to query a session store for every request. The payload (`{ id, email, role }`) contains just enough information for middleware to authorise requests without additional database hits. A supplementary SESSIONS table provides server-side revocation capability (logout, suspicious activity), combining the performance benefits of JWTs with the security of session invalidation — directly implementing Algorithm 3.1 from Chapter Three.

#### Helmet.js
**Why chosen:** Helmet sets 11 security-relevant HTTP headers (including Content-Security-Policy, X-Frame-Options, X-XSS-Protection, Strict-Transport-Security) with a single line, implementing the OWASP security recommendations from Chapter Two without manual header configuration.

#### PDFKit
**Why chosen:** PDFKit is a pure JavaScript PDF generation library that streams PDF documents directly to the HTTP response — implementing the report generation algorithm (Algorithm 3.3) without requiring temporary file storage. It supports precise layout control for financial summary tables and transaction lists.

### Frontend

#### React.js (via Vite)
**Why chosen:** React's component-based architecture enables reusable UI components (BudgetCard, Modal, Toast, Charts) that can be composed across multiple pages. Its Virtual DOM ensures efficient re-rendering when transaction or budget data changes — critical for a dashboard that updates after every transaction. Vite was chosen over Create React App because of its significantly faster hot module replacement (HMR) during development and optimised production builds.

#### React Router v6
**Why chosen:** Enables client-side routing for a Single Page Application (SPA) experience — navigating between Dashboard, Transactions, Budgets, Reports, and Profile without full page reloads. Protected routes (`<ProtectedRoute />`) redirect unauthenticated users to the login page, enforcing client-side access control.

#### Chart.js + react-chartjs-2
**Why chosen:** Chart.js is the most widely adopted open-source charting library for the web. Three chart types are implemented as specified in Chapter Three and validated by Pérez-Amaral et al. (2020):
- **Doughnut/Pie Chart** — expenditure breakdown by category (most effective for proportion understanding)
- **Bar Chart** — monthly income vs. expenses for the last 6 months (best for comparative analysis)
- **Line Chart** — daily cumulative spending trend (best for trend identification over time)

react-chartjs-2 provides idiomatic React wrappers that integrate seamlessly with React's state management.

#### Tailwind CSS
**Why chosen:** Tailwind's utility-first approach enables rapid, consistent UI development without writing custom CSS files. Its responsive utility classes (`md:grid-cols-2`, `lg:grid-cols-4`) implement the responsive design requirement (NFR: Compatibility) with minimal effort. Tailwind's purge/JIT compilation removes unused CSS, resulting in production CSS bundles of ~5–10 KB — important for the low-bandwidth environments described in Chapter Two.

#### Axios
**Why chosen:** Axios provides interceptors — middleware functions that automatically attach JWT tokens to every outgoing request and handle 401 responses globally (redirecting to login). This eliminates repetitive token-handling code across 30+ API calls throughout the application.

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/hybridthegamer/expense-tracker-and-budgeting.git
cd expense-tracker-and-budgeting
```

### 2. Create the MySQL Database

```sql
CREATE DATABASE expense_tracker_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your values (see [Environment Variables](#environment-variables) below).

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Start the Backend Server

```bash
# Development (with nodemon auto-restart)
npm run dev

# Production
npm start
```

The API server starts on `http://localhost:5000`. On first run, Sequelize automatically creates all 7 database tables via `sequelize.sync()`.

### 6. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 7. Start the Frontend Development Server

```bash
npm run dev
```

The application opens at `http://localhost:3000`.

### 8. First Login

Register a new account at `http://localhost:3000/register`. Upon registration, 16 default categories (10 expense + 6 income) are automatically seeded for your account.

---

## Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=expense_tracker_db
DB_USER=root
DB_PASS=your_mysql_password
JWT_SECRET=replace_this_with_a_long_random_secret_key_minimum_32_chars
JWT_EXPIRES_IN=24h
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

> **Security note:** Never commit the `.env` file to version control. The `.gitignore` excludes it by default.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, receive JWT |
| POST | `/api/auth/logout` | Yes | Invalidate session |
| GET | `/api/auth/profile` | Yes | Get current user profile |
| PUT | `/api/auth/profile` | Yes | Update name/currency |
| PUT | `/api/auth/change-password` | Yes | Change password |
| GET | `/api/transactions` | Yes | List transactions (paginated, filterable) |
| POST | `/api/transactions` | Yes | Create transaction |
| PUT | `/api/transactions/:id` | Yes | Update transaction |
| DELETE | `/api/transactions/:id` | Yes | Delete transaction |
| GET | `/api/budgets` | Yes | List budgets with live stats |
| POST | `/api/budgets` | Yes | Create budget |
| PUT | `/api/budgets/:id` | Yes | Update budget |
| DELETE | `/api/budgets/:id` | Yes | Delete budget |
| GET | `/api/categories` | Yes | List categories |
| POST | `/api/categories` | Yes | Create custom category |
| DELETE | `/api/categories/:id` | Yes | Delete custom category |
| GET | `/api/alerts` | Yes | List alerts |
| PATCH | `/api/alerts/:id/read` | Yes | Mark alert as read |
| PATCH | `/api/alerts/read-all` | Yes | Mark all alerts as read |
| GET | `/api/dashboard` | Yes | Full dashboard statistics |
| POST | `/api/reports/generate` | Yes | Generate and download PDF/CSV |
| GET | `/api/reports/history` | Yes | View past report metadata |
| GET | `/api/admin/users` | Admin | List all users |
| GET | `/api/admin/stats` | Admin | System statistics |
| PATCH | `/api/admin/users/:id/role` | Admin | Change user role |

---

## Project Structure

```
expense-tracker-and-budgeting/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js         # Sequelize instance
│   │   ├── models/
│   │   │   ├── index.js            # Model associations
│   │   │   ├── User.js
│   │   │   ├── Transaction.js
│   │   │   ├── Budget.js
│   │   │   ├── Category.js
│   │   │   ├── Alert.js
│   │   │   ├── Report.js
│   │   │   └── Session.js
│   │   ├── controllers/
│   │   │   ├── authController.js   # Algorithm 3.1 (auth)
│   │   │   ├── transactionController.js
│   │   │   ├── budgetController.js
│   │   │   ├── categoryController.js
│   │   │   ├── alertController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── reportController.js # Algorithm 3.3 (reports)
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT verification
│   │   │   └── validate.js         # express-validator handler
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── transactions.js
│   │   │   ├── budgets.js
│   │   │   ├── categories.js
│   │   │   ├── alerts.js
│   │   │   ├── dashboard.js
│   │   │   ├── reports.js
│   │   │   └── admin.js
│   │   ├── utils/
│   │   │   ├── budgetMonitor.js    # Algorithm 3.2 (budget threshold)
│   │   │   └── reportGenerator.js  # PDF + CSV generation
│   │   └── app.js                  # Express application entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js            # Axios instance + interceptors
    │   ├── context/
    │   │   └── AuthContext.jsx     # Global auth state
    │   ├── components/
    │   │   ├── Layout/
    │   │   │   ├── Layout.jsx
    │   │   │   ├── Navbar.jsx      # Alert bell with unread count
    │   │   │   └── Sidebar.jsx
    │   │   ├── Charts/
    │   │   │   ├── SpendingPieChart.jsx
    │   │   │   ├── MonthlyBarChart.jsx
    │   │   │   └── TrendLineChart.jsx
    │   │   ├── Budget/
    │   │   │   └── BudgetCard.jsx  # Colour-coded progress bar
    │   │   └── common/
    │   │       ├── Modal.jsx
    │   │       ├── Toast.jsx
    │   │       ├── ProtectedRoute.jsx
    │   │       └── LoadingSpinner.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx       # 4 stat cards + 3 charts
    │   │   ├── Transactions.jsx    # Paginated, filterable table
    │   │   ├── Budgets.jsx         # Budget cards with live stats
    │   │   ├── Reports.jsx         # PDF/CSV export
    │   │   └── Profile.jsx         # Account settings
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Key Features

- **Secure Authentication** — JWT + bcrypt (cost factor 10), server-side session management, automatic token renewal
- **Transaction Management** — Full CRUD with pagination (10/page), filtering by type/category/date range/description
- **Budget Monitoring** — Real-time utilisation tracking; automated WARNING (80%) and EXCEEDED (100%) alerts (Algorithm 3.2)
- **Interactive Dashboard** — 4 KPI cards + doughnut chart + 6-month bar chart + daily trend line chart
- **PDF & CSV Reports** — Algorithmically generated (Algorithm 3.3) with summary statistics and transaction history
- **Custom Categories** — 16 pre-seeded default categories; users can create unlimited custom categories
- **Admin Panel** — User management and system statistics at `/api/admin/*`
- **Responsive Design** — Tailwind CSS grid layouts, mobile-first sidebar, tested on Chrome/Firefox/Safari/Edge

---

## Academic Context

This project was developed as a final-year Computer Science project implementing the specifications, algorithms, and architectural design from Chapters 1–3:

- **Methodology**: Agile/Scrum (5 × 2-week sprints as defined in Section 3.2.1)
- **Architecture**: Three-tier client-server (Section 3.5.1) with MVC backend pattern (Section 3.5.2)
- **Database**: 7-table schema matching the ER Diagram (Section 3.10) and Logical Database Schema (Figure 3.7)
- **Algorithms**: All three specified algorithms implemented — Authentication (3.13.1), Budget Monitoring (3.13.2), Report Generation (3.13.3)
- **Security**: OWASP Top 10 countermeasures (bcrypt, parameterised queries via Sequelize, HTTPS-ready, helmet headers, JWT)
- **Visualisation**: Three chart types empirically validated by Pérez-Amaral et al. (2020) for financial insight

**References (subset):** Obi & Chukwu (2023), Tufail et al. (2021), Pérez-Amaral et al. (2020), Sommerville (2016), OWASP (2021), Elmasri & Navathe (2016), Pressman & Maxim (2020).
