# Penny — Upgrade Notes

## New Features Added

### 📊 Analytics & Insights
- **Month vs Month**: Dashboard shows % change vs last month
- **Biggest Expense Day**: Highlighted in Insights panel
- **30-day Rolling Average**: Daily spend average shown in Insights
- **Unusual Spending Alert**: Snackbar alert if today's spend is 3× daily avg

### ✏️ Expense Management
- **Edit Expense**: Tap the pencil icon on any expense to edit amount, note, category
- **Undo Delete**: Snackbar appears after deleting with 5-second Undo button
- **Recurring Expenses**: Mark any expense as 🔁 recurring when adding

### 💰 Budget & Goals
- **Monthly Limit**: Set monthly budget (in addition to daily) via Settings
- **Limit Alert**: Notification snackbar at 80% of daily/monthly budget
- **Savings Goal Tracker**: Set goal name + amount, track progress on Dashboard

### 👛 Wallet
- **Wallet Balance Tracker**: Track Cash, UPI, Credit Card balances separately
- Shown as card on Dashboard when balances > 0

### 🔀 Split Expense
- Divide a bill between multiple people
- Track who paid vs who owes
- Auto-adds your share as an expense

### 📲 UPI Import
- Paste UPI SMS messages
- Auto-extracts amount, merchant, date
- Select which to import in bulk

### 🏷️ Custom Categories
- Create your own categories with custom emoji & name
- Works in QuickAdd and EditExpense

### 🎨 Themes
- 6 color themes: Default, Forest, Ocean, Sunset, Lavender, Rose
- Accessible via Settings → Theme tab

### ⚙️ Settings Panel
- Unified settings: Limits, Goals, Wallet, Categories, Theme (was separate modals)

## Backend Changes
- `PATCH /expenses/:id` — edit expense endpoint
- `isRecurring` field on Expense model
- Removed `enum` restriction on `category` (supports custom categories)
- CSV export includes Recurring column

## Files Changed
```
frontend/src/
  App.jsx                    — added Snackbar
  context/AppContext.jsx     — major upgrade: themes, snackbar, monthly limit, savings goal, wallet, undo, insights
  utils/parser.js            — UPI SMS parser, custom categories
  utils/api.js               — added update() method
  components/
    Dashboard.jsx            — insights, savings goal, wallet, monthly limit bar, month comparison
    ExpenseList.jsx          — edit modal, undo-delete, recurring badge
    QuickAdd.jsx             — recurring toggle, custom categories
    Header.jsx               — new menu items
    Snackbar.jsx             — NEW
    UpiImport.jsx            — NEW
    SplitExpense.jsx         — NEW
    SettingsPanel.jsx        — NEW (replaces LimitModal)
  index.css                  — 6 theme CSS variables, animation fixes

backend/
  models/Expense.js          — isRecurring field, removed category enum
  routes/expenses.js         — PATCH route, isRecurring in POST, CSV update
```
