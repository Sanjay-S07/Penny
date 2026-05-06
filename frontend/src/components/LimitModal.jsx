import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function LimitModal({ onClose }) {
  const { dailyLimit, updateDailyLimit } = useApp();
  const [value, setValue] = useState(dailyLimit || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await updateDailyLimit(value);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative card p-6 w-full max-w-sm animate-slide-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 btn-ghost p-1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <div className="text-3xl mb-3">🎯</div>
        <h2 className="font-display text-xl font-semibold mb-1">Daily spending limit</h2>
        <p className="text-sm text-[var(--text-muted)] mb-5">
          Get warned when you're close to your daily budget.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] font-mono">₹</span>
            <input
              type="number"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="e.g. 500"
              className="input-field pl-8"
              min="1"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-center">
            {loading ? 'Saving...' : 'Set limit'}
          </button>
          {dailyLimit && (
            <button
              type="button"
              onClick={async () => { await updateDailyLimit(null); onClose(); }}
              className="w-full py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
            >
              Remove limit
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
