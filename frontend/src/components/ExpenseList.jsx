import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getCategoryMeta, formatCurrency, getCategories } from '../utils/parser';
import { format, isToday, isYesterday, isThisWeek } from 'date-fns';

const groupByDate = (expenses) => {
  const groups = {};
  expenses.forEach(exp => {
    const date = new Date(exp.date);
    let label;
    if (isToday(date)) label = 'Today';
    else if (isYesterday(date)) label = 'Yesterday';
    else if (isThisWeek(date)) label = format(date, 'EEEE');
    else label = format(date, 'MMM d');
    if (!groups[label]) groups[label] = [];
    groups[label].push(exp);
  });
  return groups;
};

function EditModal({ expense, onSave, onClose }) {
  const [amount, setAmount] = useState(String(expense.amount));
  const [note, setNote] = useState(expense.note || '');
  const [category, setCategory] = useState(expense.category);
  const [loading, setLoading] = useState(false);
  const categories = getCategories();

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    setLoading(true);
    try {
      await onSave(expense._id, {
        amount: parseFloat(amount),
        note,
        category,
      });
      onClose();
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-sm p-5 animate-slide-up" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold text-base mb-4">Edit Expense</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="input-field"
              placeholder="0"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Note</label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              className="input-field"
              placeholder="Description"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`tag transition-all text-xs ${cat.id === category ? 'text-white' : 'bg-black/5 dark:bg-white/5 text-[var(--text-muted)]'}`}
                  style={cat.id === category ? { background: cat.color } : {}}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={onClose} className="flex-1 btn-ghost border border-[var(--border)] text-sm py-2.5">Cancel</button>
            <button onClick={handleSave} disabled={loading} className="flex-1 btn-primary text-sm">
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExpenseItem({ expense, onDelete, onEdit }) {
  const [deleting, setDeleting] = useState(false);
  const meta = getCategoryMeta(expense.category);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try { await onDelete(expense._id); }
    catch { setDeleting(false); }
  };

  return (
    <div className={`flex items-center gap-3 py-3 transition-all duration-300 ${deleting ? 'opacity-30 scale-95' : ''}`}>
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
        style={{ background: meta.color + '22' }}
      >
        {meta.emoji}
        {expense.isRecurring && (
          <span className="absolute -top-1 -right-1 text-[8px]">🔁</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium capitalize truncate flex items-center gap-1">
            {expense.note || meta.label}
            {expense.isRecurring && <span className="text-[10px] opacity-50">🔁</span>}
          </span>
          <span className="text-sm font-mono font-semibold flex-shrink-0">
            {formatCurrency(expense.amount)}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span
            className="tag text-[10px] px-2 py-0.5"
            style={{ background: meta.color + '22', color: meta.color }}
          >
            {meta.label}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {format(new Date(expense.date), 'h:mm a')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-0.5 flex-shrink-0">
        <button
          onClick={() => onEdit(expense)}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all duration-150"
          title="Edit"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-150"
          title="Delete"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

const SkeletonItem = () => (
  <div className="flex items-center gap-3 py-3">
    <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/3 rounded" />
    </div>
    <div className="skeleton h-5 w-14 rounded" />
  </div>
);

export default function ExpenseList() {
  const { expenses, deleteExpense, updateExpense, loading } = useApp();
  const [editingExpense, setEditingExpense] = useState(null);

  const groups = groupByDate(expenses);

  if (loading) {
    return (
      <div className="card p-4 space-y-0 divide-y divide-[var(--border)]">
        {[...Array(5)].map((_, i) => <SkeletonItem key={i} />)}
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wide">Recent</h2>
        <span className="text-xs text-[var(--text-muted)] font-mono">{expenses.length} entries</span>
      </div>

      {expenses.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl mb-3">🌿</div>
          <p className="text-sm font-medium text-[var(--text-muted)]">No expenses yet</p>
          <p className="text-xs text-[var(--text-muted)]/60 mt-1">Add your first one above</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {Object.entries(groups).map(([date, items]) => (
            <div key={date}>
              <div className="px-4 py-2 bg-black/2 dark:bg-white/2 border-b border-[var(--border)]">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">{date}</span>
              </div>
              <div className="px-4 divide-y divide-[var(--border)]">
                {items.map(exp => (
                  <ExpenseItem
                    key={exp._id}
                    expense={exp}
                    onDelete={deleteExpense}
                    onEdit={setEditingExpense}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingExpense && (
        <EditModal
          expense={editingExpense}
          onSave={updateExpense}
          onClose={() => setEditingExpense(null)}
        />
      )}
    </div>
  );
}
