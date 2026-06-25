# Expense Tracker and Budgeting Web Application

A full-stack personal finance management system developed as a Final Year Project (FYP). The application enables users to track income and expenses, create and monitor budgets, receive automated threshold alerts, and export detailed financial reports.

---

## Project Overview

This system provides a comprehensive solution for personal financial management, addressing the common challenge of untracked spending and budget overruns. Key capabilities include:

- Secure user authentication with JWT and bcrypt password hashing
- Full CRUD operations for income and expense transactions
- Automated budget monitoring with 80% (WARNING) and 100% (EXCEEDED) threshold alerts
- Interactive dashboards with Chart.js visualisations (pie chart, bar chart, line graph)
- Financial report export in PDF and CSV formats
- Role-based access control (user / admin)
- Responsive design optimised for desktop and mobile

---

## System Requirements

| Requirement | Version |
|---|---|
| Node.js | 18.0.0 or later |
| npm | 9.0.0 or later |
| MySQL | 8.0 or later |
| Operating System | macOS, Linux, or Windows 10+ |

---

## Technology Stack and Justification

### Frontend

| Technology | Justification |
|---|---|
| **React.js (v18)** | Component-based UI architecture enables reusable, maintainable code. Virtual DOM ensures efficient re-renders for dynamic data (real-time balances, chart updates). The ecosystem and community support make it ideal for academic and production projects. |
| **Vite** | Significantly faster development server than Create React App via native ES module bundling. HMR (Hot Module Replacement) reduces iteration time during development. |
| **React Router v6** | Declarative client-side routing with protected route patterns. The v6 `<Routes>` API simplifies nested layouts and guards. |
| **Chart.js + react-chartjs-2** | Lightweight, highly configurable charting library. react-chartjs-2 provides idiomatic React integration. Supports the three required chart types (Doughnut, Bar, Line) with minimal bundle overhead. |
| **Axios** | Promise-based HTTP client with request/response interceptors, enabling centralised JWT attachment and 401 redirect logic. Cleaner API than the native Fetch API for error handling and configuration. |
| **Tailwind CSS** | Utility-first CSS eliminates context switching between files, accelerates UI development, and produces consistent spacing/colour systems. PurgeCSS integration keeps production bundles lean. |

### Backend

| Technology | Justification |
|---|---|
| **Node.js + Express.js** | JavaScript across the full stack reduces cognitive overhead. Express is minimal and non-opinionated, allowing precise control over middleware, routing, and error handling. |
| **MySQL 8.0** | Relational database with strong ACID compliance, suitable for financial data requiring referential integrity (foreign keys, cascading deletes). Well-supported by cloud providers for production deployment. |
| **Sequelize ORM** | Abstracts SQL into JavaScript objects, enabling model-driven development. Association declarations (hasMany, belongsTo) simplify complex JOIN queries. The `alter: true` sync mode streamlines schema evolution during development. |
| **bcryptjs** | Industry-standard password hashing with adaptive cost factor. Cost factor 10 provides a good balance between security and performance. The `js` variant avoids native module compilation issues across environments. |
| **jsonwebtoken (JWT)** | Stateless authentication that scales horizontally. Token payload carries user_id and role, enabling route-level authorisation without additional database lookups. 24-hour expiry with session invalidation via the SESSIONS table. |
| **pdfkit** | Pure-JavaScript PDF generation that streams directly to the HTTP response, avoiding temporary file creation. Supports text, lines, page breaks, and multi-page documents. |
| **helmet** | Sets 14 security-related HTTP headers (X-Frame-Options, X-Content-Type-Options, etc.) with a single middleware call, addressing OWASP security headers recommendations. |
| **express-validator** | Declarative input validation using a chainable API. Integrates cleanly with Express middleware pattern; returns structured error objects for client consumption. |
| **morgan** | HTTP request logging for development diagnostics and production audit trails. |
| **cors** | Configures Cross-Origin Resource Sharing to permit the React frontend (port 3000/5173) to communicate with the Express API (port 5000). |
| **dotenv** | Separates configuration from code, following the Twelve-Factor App methodology. Critical for keeping secrets out of version control. |

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Expense-Tracker-and-Budgeting
```

### 2. Create the MySQL Database

Log in to MySQL and create the database:

```sql
CREATE DATABASE expense_tracker_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configure Backend Environment Variables

```bash
cd backend
cp .env.example .env
```

Open `.env` and update the values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=expense_tracker_db
DB_USER=root
DB_PASS=your_mysql_password
JWT_SECRET=replace_with_a_long_random_string_at_least_32_chars
JWT_EXPIRES_IN=24h
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

> **Security note**: Generate a strong `JWT_SECRET` using `openssl rand -hex 32`.

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Start the Backend Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`. Sequelize will automatically create all 7 database tables on first run (using `sync({ alter: true })`).

You should see:
```
Database connection established.
Database synced (alter mode).
Server running on port 5000 in development mode.
```

### 6. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 7. Start the Frontend Development Server

```bash
npm run dev
```

The React app will start on `http://localhost:3000`.

### 8. Register Your First Account

Navigate to `http://localhost:3000/register` and create an account. The system will automatically seed 16 default categories (10 expense + 6 income) for your account.

---

## API Endpoints Summary

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | None | Register new user |
| POST | `/login` | None | Login and receive JWT |
| POST | `/logout` | JWT | Invalidate session |
| GET | `/profile` | JWT | Get current user profile |
| PUT | `/profile` | JWT | Update name and currency |
| PUT | `/change-password` | JWT | Change password |

### Transactions (`/api/transactions`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List transactions (paginated, filterable) |
| POST | `/` | Create transaction |
| GET | `/:id` | Get single transaction |
| PUT | `/:id` | Update transaction |
| DELETE | `/:id` | Delete transaction |

**Query parameters for GET /**: `page`, `limit`, `type`, `category_id`, `start_date`, `end_date`, `search`

### Budgets (`/api/budgets`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List active budgets with spent/remaining stats |
| POST | `/` | Create budget |
| GET | `/:id` | Get budget with stats |
| PUT | `/:id` | Update budget |
| DELETE | `/:id` | Delete budget |

### Categories (`/api/categories`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List user's categories + system defaults |
| POST | `/` | Create custom category |
| PUT | `/:id` | Update custom category |
| DELETE | `/:id` | Delete custom category |

### Alerts (`/api/alerts`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List alerts (unread first) |
| PATCH | `/:id/read` | Mark single alert as read |
| PATCH | `/read-all` | Mark all alerts as read |

### Dashboard (`/api/dashboard`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | Summary stats + recent transactions + budget overview |
| GET | `/monthly-data` | Last 6 months income vs expenses |
| GET | `/spending-by-category` | Current month spending by category |
| GET | `/daily-spending` | Current month daily cumulative spending |

### Reports (`/api/reports`)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/generate` | Generate and stream PDF or CSV report |
| GET | `/history` | List past generated reports |

### Admin (`/api/admin`) — Admin role required

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | List all users (paginated) |
| GET | `/users/:id` | Get user details |
| PUT | `/users/:id/role` | Change user role |
| GET | `/stats` | System-wide statistics |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health status |

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Express server port |
| `DB_HOST` | Yes | `localhost` | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_NAME` | Yes | — | Database name |
| `DB_USER` | Yes | — | Database username |
| `DB_PASS` | Yes | — | Database password |
| `JWT_SECRET` | Yes | — | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | `24h` | JWT token expiry |
| `NODE_ENV` | No | `development` | Environment mode |
| `FRONTEND_URL` | No | `http://localhost:3000` | CORS allowed origin |

---

## Project Structure

```
Expense-Tracker-and-Budgeting/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # Sequelize connection
│   │   ├── models/
│   │   │   ├── index.js             # Associations
│   │   │   ├── User.js
│   │   │   ├── Category.js
│   │   │   ├── Transaction.js
│   │   │   ├── Budget.js
│   │   │   ├── Alert.js
│   │   │   ├── Report.js
│   │   │   └── Session.js
│   │   ├── controllers/
│   │   │   ├── authController.js    # FR01, FR02, FR03, FR14
│   │   │   ├── transactionController.js  # FR04, FR05, FR06
│   │   │   ├── budgetController.js  # FR07, FR08
│   │   │   ├── categoryController.js     # FR10
│   │   │   ├── alertController.js   # FR09
│   │   │   ├── dashboardController.js    # FR11, FR12
│   │   │   ├── reportController.js  # FR13
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT protect + adminOnly — FR15
│   │   │   └── validate.js          # express-validator runner
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── transactions.js
│   │   │   ├── budgets.js
│   │   │   ├── categories.js
│   │   │   ├── alerts.js
│   │   │   ├── reports.js
│   │   │   ├── dashboard.js
│   │   │   └── admin.js
│   │   ├── utils/
│   │   │   ├── budgetMonitor.js     # Algorithm 2 — FR09
│   │   │   └── reportGenerator.js   # PDF + CSV generation — FR13
│   │   └── app.js                   # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js             # Axios instance with interceptors
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Auth state, login/logout
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   ├── Layout.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── Charts/
│   │   │   │   ├── SpendingPieChart.jsx
│   │   │   │   ├── MonthlyBarChart.jsx
│   │   │   │   └── TrendLineChart.jsx
│   │   │   ├── common/
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Toast.jsx
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   └── LoadingSpinner.jsx
│   │   │   └── Budget/
│   │   │       └── BudgetCard.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Budgets.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Profile.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
└── README.md
```

---

## Database Schema

The application uses 7 MySQL tables managed by Sequelize ORM:

- **USERS** — Account credentials and preferences
- **CATEGORIES** — System-default and user-defined transaction categories
- **TRANSACTIONS** — Individual income and expense records
- **BUDGETS** — Spending limits per category and time period
- **ALERTS** — Automated threshold notifications (80% / 100%)
- **REPORTS** — Metadata log of generated reports
- **SESSIONS** — Active JWT sessions for token invalidation

---

## Implemented Functional Requirements

| FR | Description | Status |
|---|---|---|
| FR01 | User registration (email, name, password) | Implemented |
| FR02 | JWT-based login | Implemented |
| FR03 | Profile update and password change | Implemented |
| FR04 | Add income/expense transactions | Implemented |
| FR05 | Edit and delete transactions | Implemented |
| FR06 | Paginated, filterable transaction history | Implemented |
| FR07 | Create budgets (name, category, limit, period, dates) | Implemented |
| FR08 | Real-time remaining budget balance | Implemented |
| FR09 | Alerts at 80% and 100% budget thresholds | Implemented |
| FR10 | Default and custom categories | Implemented |
| FR11 | Dashboard with summary statistics | Implemented |
| FR12 | Charts: pie, bar (6 months), line (trend) | Implemented |
| FR13 | PDF and CSV report export | Implemented |
| FR14 | bcrypt password hashing (cost factor 10) | Implemented |
| FR15 | Security headers (helmet), JWT middleware | Implemented |

---

## Screenshots

> Screenshots will be added after deployment. The application includes the following views:
> - Login and Registration pages
> - Dashboard with summary cards and interactive charts
> - Transactions list with filtering and pagination
> - Budget tracking with colour-coded progress bars
> - Report generation with download functionality
> - User profile management

---

## Academic Context

This application was developed as a Final Year Project for the Bachelor of Science in Computer Science programme. It demonstrates the application of software engineering principles including:

- RESTful API design
- Relational database modelling with normalisation
- Client-server architecture
- Secure authentication mechanisms
- Algorithmic problem solving (budget threshold monitoring)
- Frontend state management
- Responsive UI/UX design

---

## Contributing

This is an academic project. For queries, contact: franklinnwachukwu415@gmail.com
