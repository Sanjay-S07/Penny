import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { expensesApi, authApi } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ today: 0, week: 0, month: 0, byCategory: {} });
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'default');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [dailyLimit, setDailyLimit] = useState(() => {
    const lim = localStorage.getItem('dailyLimit');
    return lim ? parseFloat(lim) : null;
  });
  const [monthlyLimit, setMonthlyLimit] = useState(() => {
    const lim = localStorage.getItem('monthlyLimit');
    return lim ? parseFloat(lim) : null;
  });
  const [savingsGoal, setSavingsGoal] = useState(() => {
    try { return JSON.parse(localStorage.getItem('savingsGoal') || 'null'); } catch { return null; }
  });
  const [snackbar, setSnackbar] = useState(null); // { message, action, onAction }
  const [walletBalances, setWalletBalances] = useState(() => {
    try { return JSON.parse(localStorage.getItem('walletBalances') || '{"cash":0,"upi":0,"card":0}'); }
    catch { return { cash: 0, upi: 0, card: 0 }; }
  });
  const snackbarTimer = useRef(null);

  // Apply dark mode & theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const fetchData = useCallback(async () => {
    try {
      const [expRes, sumRes] = await Promise.all([
        expensesApi.getAll({ limit: 100 }),
        expensesApi.getSummary(),
      ]);
      setExpenses(expRes.data);
      setSummary(sumRes.data);

      // Unusual spending alert
      const todayTotal = sumRes.data.today;
      const avg = sumRes.data.month / 30;
      if (avg > 0 && todayTotal > avg * 3) {
        showSnackbar(`⚠️ You spent ${Math.round(todayTotal / avg)}x more than usual today`);
      }

      // Limit alerts
      if (dailyLimit && todayTotal >= dailyLimit * 0.8 && todayTotal < dailyLimit) {
        showSnackbar(`🎯 You've used 80% of today's budget`);
      }
      if (monthlyLimit && sumRes.data.month >= monthlyLimit * 0.8 && sumRes.data.month < monthlyLimit) {
        showSnackbar(`📊 You've used 80% of this month's budget`);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [dailyLimit, monthlyLimit]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (token) {
      authApi.me()
        .then(r => {
          setUser(r.data.user);
          if (r.data.user.dailyLimit) setDailyLimit(r.data.user.dailyLimit);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setToken(null);
        });
    }
  }, [token]);

  const showSnackbar = (message, action = null, onAction = null, duration = 4000) => {
    if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
    setSnackbar({ message, action, onAction });
    snackbarTimer.current = setTimeout(() => setSnackbar(null), duration);
  };

  const hideSnackbar = () => {
    if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
    setSnackbar(null);
  };

  const addExpense = async (data) => {
    const res = await expensesApi.create(data);
    setExpenses(prev => [res.data, ...prev]);
    setSummary(prev => ({
      ...prev,
      today: prev.today + res.data.amount,
      week: prev.week + res.data.amount,
      month: prev.month + res.data.amount,
      byCategory: {
        ...prev.byCategory,
        [res.data.category]: (prev.byCategory[res.data.category] || 0) + res.data.amount,
      },
    }));
    return res.data;
  };

  const updateExpense = async (id, data) => {
    const res = await expensesApi.update(id, data);
    setExpenses(prev => prev.map(e => e._id === id ? res.data : e));
    await fetchData(); // Refresh summary
    return res.data;
  };

  const deleteExpense = async (id) => {
    const expense = expenses.find(e => e._id === id);
    setExpenses(prev => prev.filter(e => e._id !== id));
    if (expense) {
      setSummary(prev => {
        const today = new Date();
        const expDate = new Date(expense.date);
        const isToday = expDate.toDateString() === today.toDateString();
        const daysDiff = Math.floor((today - expDate) / (1000 * 60 * 60 * 24));
        return {
          ...prev,
          today: isToday ? Math.max(0, prev.today - expense.amount) : prev.today,
          week: daysDiff < 7 ? Math.max(0, prev.week - expense.amount) : prev.week,
          month: daysDiff < 31 ? Math.max(0, prev.month - expense.amount) : prev.month,
          byCategory: {
            ...prev.byCategory,
            [expense.category]: Math.max(0, (prev.byCategory[expense.category] || 0) - expense.amount),
          },
        };
      });
    }

    // Show undo snackbar
    showSnackbar(
      `Deleted "${expense?.note || expense?.category || 'expense'}"`,
      'Undo',
      async () => {
        // Re-add the expense
        if (expense) {
          try {
            await addExpense({
              amount: expense.amount,
              category: expense.category,
              note: expense.note,
              date: expense.date,
            });
          } catch (e) { console.error(e); }
        }
      },
      5000
    );

    await expensesApi.delete(id);
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    if (res.data.user.dailyLimit) setDailyLimit(res.data.user.dailyLimit);
    await fetchData();
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    fetchData();
  };

  const updateDailyLimit = async (limit) => {
    const val = limit ? parseFloat(limit) : null;
    setDailyLimit(val);
    localStorage.setItem('dailyLimit', val || '');
    if (user) await authApi.setLimit(val);
  };

  const updateMonthlyLimit = (limit) => {
    const val = limit ? parseFloat(limit) : null;
    setMonthlyLimit(val);
    localStorage.setItem('monthlyLimit', val || '');
  };

  const updateSavingsGoal = (goal) => {
    setSavingsGoal(goal);
    localStorage.setItem('savingsGoal', JSON.stringify(goal));
  };

  const updateWalletBalances = (balances) => {
    setWalletBalances(balances);
    localStorage.setItem('walletBalances', JSON.stringify(balances));
  };

  const toggleDark = () => setDarkMode(d => !d);

  const limitWarning = dailyLimit && summary.today > dailyLimit;
  const limitPercent = dailyLimit ? Math.min((summary.today / dailyLimit) * 100, 100) : 0;
  const monthlyLimitPercent = monthlyLimit ? Math.min((summary.month / monthlyLimit) * 100, 100) : 0;

  // Stats computed from expenses
  const getInsights = () => {
    if (!expenses.length) return {};

    // Biggest expense day
    const byDay = {};
    expenses.forEach(e => {
      const d = new Date(e.date).toDateString();
      byDay[d] = (byDay[d] || 0) + e.amount;
    });
    const biggestDay = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];

    // Rolling 30-day average daily spend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const last30 = expenses.filter(e => new Date(e.date) >= thirtyDaysAgo);
    const avgDaily = last30.length ? last30.reduce((s, e) => s + e.amount, 0) / 30 : 0;

    // Month vs month
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonthTotal = expenses.filter(e => new Date(e.date) >= thisMonthStart).reduce((s, e) => s + e.amount, 0);
    const lastMonthTotal = expenses.filter(e => {
      const d = new Date(e.date);
      return d >= lastMonthStart && d < thisMonthStart;
    }).reduce((s, e) => s + e.amount, 0);
    const monthChange = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : null;

    return { biggestDay, avgDaily, monthChange, thisMonthTotal, lastMonthTotal };
  };

  return (
    <AppContext.Provider value={{
      expenses, summary, loading, darkMode, toggleDark,
      theme, setTheme,
      user, token, login, logout,
      addExpense, updateExpense, deleteExpense,
      dailyLimit, updateDailyLimit, limitWarning, limitPercent,
      monthlyLimit, updateMonthlyLimit, monthlyLimitPercent,
      savingsGoal, updateSavingsGoal,
      walletBalances, updateWalletBalances,
      snackbar, showSnackbar, hideSnackbar,
      refetch: fetchData,
      getInsights,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
