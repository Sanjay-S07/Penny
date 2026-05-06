import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { parseSmartInput, getCategoryMeta, getCategories, formatCurrency } from '../utils/parser';

export default function QuickAdd({ onClose }) {
  const { addExpense } = useApp();
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [overrideCategory, setOverrideCategory] = useState(null);
  const [isRecurring, setIsRecurring] = useState(false);
  const inputRef = useRef(null);
  const categories = getCategories();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const result = parseSmartInput(input);
    setParsed(result);
    setOverrideCategory(null);
    setError('');
  }, [input]);

  const effectiveCategory = overrideCategory || parsed?.category || 'other';
  const meta = getCategoryMeta(effectiveCategory);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!parsed || !parsed.amount) {
      setError('Enter an amount, e.g. "120 food lunch"');
      return;
    }
    setLoading(true);
    try {
      await addExpense({
        amount: parsed.amount,
        category: effectiveCategory,
        note: parsed.note,
        date: new Date().toISOString(),
        isRecurring,
      });
      setSuccess(true);
      setTimeout(() => {
        setInput('');
        setParsed(null);
        setSuccess(false);
        setIsRecurring(false);
        if (onClose) onClose();
      }, 600);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-4 animate-slide-up">
      <div className="flex items-center gap-2 mb-3">
        <div className="text-xl">{meta.emoji}</div>
        <p className="text-sm font-medium text-[var(--text-muted)]">
          {parsed ? `${meta.label} · ${formatCurrency(parsed.amount)}` : 'Quick add expense'}
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder='e.g. "120 food lunch" or "45 uber"'
            className="input-field pr-12 font-mono"
            disabled={loading || success}
          />
          {input && (
            <button type="button" onClick={() => setInput('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </button>
          )}
        </div>

        {/* Category override pills */}
        {parsed && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setOverrideCategory(cat.id === effectiveCategory ? null : cat.id)}
                className={`tag transition-all duration-150 text-xs ${
                  cat.id === effectiveCategory
                    ? 'text-white'
                    : 'bg-black/5 dark:bg-white/5 text-[var(--text-muted)] hover:bg-black/10 dark:hover:bg-white/10'
                }`}
                style={cat.id === effectiveCategory ? { background: cat.color } : {}}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Recurring toggle */}
        {parsed && (
          <button
            type="button"
            onClick={() => setIsRecurring(r => !r)}
            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl transition-all ${
              isRecurring
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400'
                : 'bg-black/5 dark:bg-white/5 text-[var(--text-muted)]'
            }`}
          >
            <span>🔁</span>
            <span>{isRecurring ? 'Recurring (marked)' : 'Mark as recurring'}</span>
          </button>
        )}

        {error && <p className="text-xs text-red-500">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!parsed || loading || success}
          className={`w-full py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
            success ? 'bg-green-400 text-white' : 'btn-primary'
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {success ? '✓ Added!' : loading ? 'Adding...' : parsed ? `Add ${formatCurrency(parsed.amount)}` : 'Add Expense'}
        </button>
      </div>

      <p className="mt-2.5 text-xs text-center text-[var(--text-muted)]">
        Try: <span className="font-mono">250 dinner</span>, <span className="font-mono">45 uber</span>, <span className="font-mono">1200 shopping amazon</span>
      </p>
    </div>
  );
}
