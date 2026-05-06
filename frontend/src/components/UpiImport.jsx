import { useState } from 'react';
import { parseUpiSms } from '../utils/parser';
import { useApp } from '../context/AppContext';
import { getCategoryMeta, getCategories, formatCurrency } from '../utils/parser';

export default function UpiImport({ onClose }) {
  const { addExpense } = useApp();
  const [smsText, setSmsText] = useState('');
  const [parsed, setParsed] = useState([]);
  const [selected, setSelected] = useState([]);
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState(false);

  const handleParse = () => {
    const results = parseUpiSms(smsText);
    setParsed(results);
    setSelected(results.map((_, i) => i));
  };

  const handleImport = async () => {
    if (!selected.length) return;
    setImporting(true);
    try {
      for (const idx of selected) {
        const exp = parsed[idx];
        await addExpense({
          amount: exp.amount,
          category: exp.category,
          note: exp.note,
          date: exp.date.toISOString(),
        });
      }
      setDone(true);
      setTimeout(onClose, 1200);
    } catch (e) {
      console.error(e);
    } finally {
      setImporting(false);
    }
  };

  const toggleSelect = (i) => {
    setSelected(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-sm p-5 animate-slide-up max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-base">Import UPI SMS</h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)]">✕</button>
        </div>

        {!parsed.length ? (
          <>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Paste your UPI transaction SMS messages below. Each line = one transaction.
            </p>
            <textarea
              value={smsText}
              onChange={e => setSmsText(e.target.value)}
              className="input-field h-36 resize-none text-xs"
              placeholder={"Rs.250 debited from a/c XX1234 to VPA zomato@upi on 05-05-26\nPaid Rs 500 to Amazon Pay on 04-05-26\nRs.45 sent to ola@upi"}
            />
            <button
              onClick={handleParse}
              disabled={!smsText.trim()}
              className="w-full mt-3 btn-primary py-2.5 text-sm disabled:opacity-40"
            >
              Parse Messages
            </button>
          </>
        ) : (
          <>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Found {parsed.length} transaction{parsed.length !== 1 ? 's' : ''}. Select to import:
            </p>
            <div className="space-y-2 mb-4">
              {parsed.map((exp, i) => {
                const meta = getCategoryMeta(exp.category);
                return (
                  <div
                    key={i}
                    onClick={() => toggleSelect(i)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selected.includes(i)
                        ? 'border-green-400 bg-green-400/5'
                        : 'border-[var(--border)]'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                      style={{ borderColor: selected.includes(i) ? '#4ADE80' : 'var(--border)', background: selected.includes(i) ? '#4ADE80' : 'transparent' }}>
                      {selected.includes(i) && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                    <span className="text-base">{meta.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{exp.note || meta.label}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">{meta.label}</div>
                    </div>
                    <span className="text-sm font-mono font-semibold">{formatCurrency(exp.amount)}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setParsed([])} className="flex-1 btn-ghost border border-[var(--border)] text-sm py-2.5">Back</button>
              <button
                onClick={handleImport}
                disabled={!selected.length || importing || done}
                className={`flex-1 text-sm py-2.5 rounded-xl font-medium transition-all ${done ? 'bg-green-400 text-white' : 'btn-primary'} disabled:opacity-40`}
              >
                {done ? '✓ Imported!' : importing ? 'Importing...' : `Import ${selected.length}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
