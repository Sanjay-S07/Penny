import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getCategories, DEFAULT_CATEGORIES, formatCurrency } from '../utils/parser';

const THEMES = [
  { id: 'default', label: 'Default', emoji: '⚪', colors: ['#F5F4F0', '#4ADE80'] },
  { id: 'forest', label: 'Forest', emoji: '🌲', colors: ['#1A2E1A', '#6EE7B7'] },
  { id: 'ocean', label: 'Ocean', emoji: '🌊', colors: ['#0F1F2E', '#60A5FA'] },
  { id: 'sunset', label: 'Sunset', emoji: '🌅', colors: ['#2E1A0F', '#FB923C'] },
  { id: 'lavender', label: 'Lavender', emoji: '💜', colors: ['#1E1A2E', '#A78BFA'] },
  { id: 'rose', label: 'Rose', emoji: '🌸', colors: ['#2E1A1E', '#F472B6'] },
];

const EMOJI_OPTIONS = ['🍕','🎮','✈️','🏠','💇','🐾','📚','🎨','🏋️','🧴','🎁','🍺','☕','🎵','💻','🛒'];

export default function SettingsPanel({ onClose }) {
  const {
    dailyLimit, updateDailyLimit,
    monthlyLimit, updateMonthlyLimit,
    savingsGoal, updateSavingsGoal,
    walletBalances, updateWalletBalances,
    theme, setTheme,
    showSnackbar,
  } = useApp();

  const [tab, setTab] = useState('limits');
  const [dailyLimitInput, setDailyLimitInput] = useState(dailyLimit ? String(dailyLimit) : '');
  const [monthlyLimitInput, setMonthlyLimitInput] = useState(monthlyLimit ? String(monthlyLimit) : '');
  const [goalName, setGoalName] = useState(savingsGoal?.name || '');
  const [goalAmount, setGoalAmount] = useState(savingsGoal?.targetAmount ? String(savingsGoal.targetAmount) : '');
  const [walletInputs, setWalletInputs] = useState({
    cash: String(walletBalances.cash || 0),
    upi: String(walletBalances.upi || 0),
    card: String(walletBalances.card || 0),
  });
  const [categories, setCategories] = useState(getCategories());
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('🎯');

  const handleSaveLimits = () => {
    updateDailyLimit(dailyLimitInput || null);
    updateMonthlyLimit(monthlyLimitInput || null);
    showSnackbar('✓ Limits updated');
    onClose();
  };

  const handleSaveGoal = () => {
    if (goalAmount && goalName) {
      updateSavingsGoal({ name: goalName, targetAmount: parseFloat(goalAmount) });
      showSnackbar('✓ Savings goal set!');
    } else {
      updateSavingsGoal(null);
    }
    onClose();
  };

  const handleSaveWallet = () => {
    updateWalletBalances({
      cash: parseFloat(walletInputs.cash) || 0,
      upi: parseFloat(walletInputs.upi) || 0,
      card: parseFloat(walletInputs.card) || 0,
    });
    showSnackbar('✓ Wallet updated');
    onClose();
  };

  const addCustomCategory = () => {
    if (!newCatName.trim()) return;
    const id = newCatName.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
    const color = `hsl(${Math.random() * 360}, 65%, 55%)`;
    const newCat = { id, label: newCatName, emoji: newCatEmoji, color, custom: true };
    const custom = JSON.parse(localStorage.getItem('customCategories') || '[]');
    custom.push(newCat);
    localStorage.setItem('customCategories', JSON.stringify(custom));
    setCategories(getCategories());
    setNewCatName('');
    setNewCatEmoji('🎯');
    showSnackbar(`✓ "${newCat.label}" category added`);
  };

  const removeCustomCategory = (id) => {
    const custom = JSON.parse(localStorage.getItem('customCategories') || '[]').filter(c => c.id !== id);
    localStorage.setItem('customCategories', JSON.stringify(custom));
    setCategories(getCategories());
  };

  const tabs = [
    { id: 'limits', label: 'Limits', emoji: '🎯' },
    { id: 'goals', label: 'Goals', emoji: '💰' },
    { id: 'wallet', label: 'Wallet', emoji: '👛' },
    { id: 'categories', label: 'Categories', emoji: '🏷️' },
    { id: 'theme', label: 'Theme', emoji: '🎨' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-sm animate-slide-up overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <h3 className="font-semibold text-base">Settings</h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)]">✕</button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto scrollbar-hide border-b border-[var(--border)] px-3 pt-2 gap-1">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-shrink-0 text-xs px-3 py-2 rounded-t-lg font-medium transition-colors ${
                tab === t.id
                  ? 'bg-green-400/10 text-green-600 dark:text-green-400 border-b-2 border-green-400'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto">
          {/* LIMITS TAB */}
          {tab === 'limits' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-[var(--text-muted)] mb-1 block">Daily Budget (₹)</label>
                <input type="number" value={dailyLimitInput} onChange={e => setDailyLimitInput(e.target.value)} className="input-field" placeholder="e.g. 500" />
              </div>
              <div>
                <label className="text-xs text-[var(--text-muted)] mb-1 block">Monthly Budget (₹)</label>
                <input type="number" value={monthlyLimitInput} onChange={e => setMonthlyLimitInput(e.target.value)} className="input-field" placeholder="e.g. 15000" />
              </div>
              <p className="text-[10px] text-[var(--text-muted)]">You'll be alerted at 80% of each limit.</p>
              <button onClick={handleSaveLimits} className="w-full btn-primary py-2.5 text-sm">Save Limits</button>
            </div>
          )}

          {/* GOALS TAB */}
          {tab === 'goals' && (
            <div className="space-y-4">
              <p className="text-xs text-[var(--text-muted)]">Set a monthly savings goal. We'll track how much you saved vs your spending.</p>
              <div>
                <label className="text-xs text-[var(--text-muted)] mb-1 block">Goal Name</label>
                <input type="text" value={goalName} onChange={e => setGoalName(e.target.value)} className="input-field" placeholder="e.g. New phone, Trip to Goa" />
              </div>
              <div>
                <label className="text-xs text-[var(--text-muted)] mb-1 block">Target Amount (₹)</label>
                <input type="number" value={goalAmount} onChange={e => setGoalAmount(e.target.value)} className="input-field" placeholder="e.g. 20000" />
              </div>
              <div className="flex gap-2">
                {savingsGoal && (
                  <button onClick={() => { updateSavingsGoal(null); onClose(); }} className="flex-1 btn-ghost border border-red-200 text-red-400 text-sm py-2.5">Clear</button>
                )}
                <button onClick={handleSaveGoal} className="flex-1 btn-primary py-2.5 text-sm">Save Goal</button>
              </div>
            </div>
          )}

          {/* WALLET TAB */}
          {tab === 'wallet' && (
            <div className="space-y-4">
              <p className="text-xs text-[var(--text-muted)]">Track your balance across payment methods.</p>
              {[
                { key: 'cash', label: 'Cash', emoji: '💵' },
                { key: 'upi', label: 'UPI / Bank', emoji: '📱' },
                { key: 'card', label: 'Credit Card', emoji: '💳' },
              ].map(({ key, label, emoji }) => (
                <div key={key}>
                  <label className="text-xs text-[var(--text-muted)] mb-1 block">{emoji} {label} Balance (₹)</label>
                  <input
                    type="number"
                    value={walletInputs[key]}
                    onChange={e => setWalletInputs(w => ({ ...w, [key]: e.target.value }))}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
              ))}
              <button onClick={handleSaveWallet} className="w-full btn-primary py-2.5 text-sm">Save Balances</button>
            </div>
          )}

          {/* CATEGORIES TAB */}
          {tab === 'categories' && (
            <div className="space-y-4">
              <p className="text-xs text-[var(--text-muted)]">Default categories + your custom ones.</p>

              {/* Existing custom categories */}
              <div className="space-y-2">
                {categories.filter(c => c.custom).map(cat => (
                  <div key={cat.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/3 dark:bg-white/3">
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="text-sm flex-1">{cat.label}</span>
                    <button onClick={() => removeCustomCategory(cat.id)} className="text-red-400 text-xs">Remove</button>
                  </div>
                ))}
                {categories.filter(c => c.custom).length === 0 && (
                  <p className="text-xs text-[var(--text-muted)] text-center py-2">No custom categories yet</p>
                )}
              </div>

              {/* Add new category */}
              <div className="border border-[var(--border)] rounded-xl p-3 space-y-2">
                <p className="text-xs font-medium">Add Category</p>
                <div className="flex gap-2">
                  <div className="relative">
                    <select
                      value={newCatEmoji}
                      onChange={e => setNewCatEmoji(e.target.value)}
                      className="input-field w-16 px-2 py-2 text-center text-lg"
                    >
                      {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    className="input-field flex-1 py-2"
                    placeholder="Category name"
                  />
                </div>
                <button onClick={addCustomCategory} disabled={!newCatName.trim()} className="w-full btn-primary py-2 text-sm disabled:opacity-40">
                  Add Category
                </button>
              </div>
            </div>
          )}

          {/* THEME TAB */}
          {tab === 'theme' && (
            <div className="space-y-3">
              <p className="text-xs text-[var(--text-muted)]">Pick a color theme for the app.</p>
              <div className="grid grid-cols-3 gap-2.5">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      theme === t.id ? 'border-green-400' : 'border-[var(--border)]'
                    }`}
                  >
                    <div className="flex justify-center gap-1 mb-1.5">
                      <div className="w-4 h-4 rounded-full" style={{ background: t.colors[0] }}/>
                      <div className="w-4 h-4 rounded-full" style={{ background: t.colors[1] }}/>
                    </div>
                    <div className="text-lg">{t.emoji}</div>
                    <div className="text-[10px] font-medium mt-0.5">{t.label}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
