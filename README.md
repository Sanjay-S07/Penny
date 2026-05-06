# 🪙 Penny — Minimal Daily Expense Tracker

A clean, fast, mobile-first expense tracker with smart input parsing, dark mode, JWT auth, guest mode, and CSV export.

---

## 📁 Folder Structure

```
expense-tracker/
├── backend/
│   ├── models/
│   │   ├── Expense.js         # Mongoose schema
│   │   └── User.js            # User schema with bcrypt
│   ├── routes/
│   │   ├── expenses.js        # GET/POST/DELETE/export endpoints
│   │   └── auth.js            # Login/register/limit endpoints
│   ├── middleware/
│   │   └── auth.js            # JWT + guest mode middleware
│   ├── server.js              # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx         # Nav + dark mode + menu
    │   │   ├── Dashboard.jsx      # Stats + category bars
    │   │   ├── QuickAdd.jsx       # Smart input form
    │   │   ├── ExpenseList.jsx    # Grouped transaction list
    │   │   ├── FloatingAddButton.jsx
    │   │   ├── AuthModal.jsx
    │   │   └── LimitModal.jsx
    │   ├── context/
    │   │   └── AppContext.jsx     # Global state + API calls
    │   ├── utils/
    │   │   ├── api.js             # Axios instance + endpoints
    │   │   └── parser.js          # Smart input parser + formatters
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── vercel.json
    └── package.json
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <your-repo>
cd expense-tracker

# Backend
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in .env

# Frontend
cd ../frontend
npm install
cp .env.example .env
# VITE_API_URL defaults to /api (proxied via Vite) for local dev
```

### 2. Run Backend

```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
```

### 3. Run Frontend

```bash
cd frontend
npm run dev
# App opens at http://localhost:5173
```

---

## 🌐 API Reference

### Expenses

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/expenses` | List expenses (auth or guest) |
| `GET` | `/api/expenses/summary` | Totals: today, week, month + by category |
| `POST` | `/api/expenses` | Add expense |
| `DELETE` | `/api/expenses/:id` | Delete expense |
| `GET` | `/api/expenses/export/csv` | Download CSV |

**POST body:**
```json
{
  "amount": 120,
  "category": "food",
  "note": "lunch",
  "date": "2024-01-15T12:00:00Z"
}
```

**Categories:** `food`, `transport`, `shopping`, `entertainment`, `health`, `utilities`, `other`

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Login → JWT |
| `GET` | `/api/auth/me` | Current user |
| `PATCH` | `/api/auth/limit` | Set daily spending limit |

**Headers:**
- Authenticated: `Authorization: Bearer <token>`
- Guest: `x-guest-id: guest_abc123`

---

## 🔐 Authentication

- **Guest mode** (default): A unique ID is generated and stored in `localStorage`. Expenses are tied to this ID.
- **Registered user**: Login returns a JWT stored in `localStorage`. Expenses sync to your account and persist across devices.
- **Switching**: Migrate guest expenses by logging in — guest data is separate from account data.

---

## 🚀 Deployment

### Backend → Railway (or Render)

1. Push `backend/` to a GitHub repo
2. Connect to [Railway](https://railway.app) or [Render](https://render.com)
3. Set environment variables:
   ```
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your-random-secret
   FRONTEND_URL=https://your-frontend.vercel.app
   PORT=5000
   ```
4. Deploy — Railway auto-detects Node.js

### Database → MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create free M0 cluster
3. Create DB user → get connection string
4. Whitelist `0.0.0.0/0` (or Railway's IPs) in Network Access
5. Use the connection string as `MONGODB_URI`

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Set environment variable:
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```
4. Framework preset: **Vite**
5. Deploy ✅

---

## ✨ Features

| Feature | Details |
|---------|---------|
| **Smart input** | Type `"120 food lunch"` → auto-parses amount, category, note |
| **Guest mode** | Use instantly with no signup — data stored by browser ID |
| **JWT auth** | Secure login with 30-day tokens |
| **Dark mode** | Follows system preference, toggleable |
| **Dashboard** | Today / week / month totals + category breakdown |
| **Daily limit** | Set a budget cap with visual progress bar + warning |
| **CSV export** | Download all expenses in one click |
| **Caching** | 30-second in-memory cache reduces DB queries |
| **Rate limiting** | 200 req/15min per IP |

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS |
| Fonts | Fraunces (display), DM Sans, DM Mono |
| State | React Context + useCallback |
| HTTP | Axios |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Cache | node-cache |
| Deploy FE | Vercel |
| Deploy BE | Railway / Render |
| DB Host | MongoDB Atlas |

---

## 💡 Smart Input Examples

```
120 food lunch         → ₹120 · food · "lunch"
45 uber               → ₹45 · transport · "uber"
1200 shopping amazon  → ₹1200 · shopping · "amazon"
250 netflix           → ₹250 · entertainment · "netflix"
89.50 medicine        → ₹89.50 · health · "medicine"
500                   → ₹500 · other
```
