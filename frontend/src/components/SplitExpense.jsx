import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/parser';

export default function SplitExpense({ onClose }) {
  const { addExpense } = useApp();
  const [total, setTotal] = useState('');
  const [people, setPeople] = useState([{ name: 'Me', paid: true }, { name: '', paid: false }]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const addPerson = () => setPeople(p => [...p, { name: '', paid: false }]);
  const removePerson = (i) => setPeople(p => p.filter((_, idx) => idx !== i));
  const updatePerson = (i, field, val) => setPeople(p => p.map((person, idx) => idx === i ? { ...person, [field]: val } : person));

  const perPerson = total && people.length ? parseFloat(total) / people.length : 0;

  const handleSave = async () => {
    if (!total || !perPerson) return;
    const splits = JSON.stringify(people.map(p => ({ name: p.name || 'Person', paid: p.paid, amount: perPerson })));
    await addExpense({
      amount: perPerson,
      category: 'other',
      note: `Split: ${note || 'Expense'} (my share)`,
      date: new Date().toISOString(),
    });
    // Save split info locally
    const existing = JSON.parse(localStorage.getItem('splits') || '[]');
    existing.push({ id: Date.now(), total: parseFloat(total), note, people, perPerson, date: new Date() });
    localStorage.setItem('splits', JSON.stringify(existing));
    setSaved(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-sm p-5 animate-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-base">Split Expense</h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)]">✕</button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Total Amount (₹)</label>
            <input type="number" value={total} onChange={e => setTotal(e.target.value)} className="input-field" placeholder="0" />
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Description</label>
            <input type="text" value={note} onChange={e => setNote(e.target.value)} className="input-field" placeholder="Dinner, movie, etc." />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-[var(--text-muted)]">People ({people.length})</label>
              <button onClick={addPerson} className="text-xs text-green-500 font-medium">+ Add</button>
            </div>
            <div className="space-y-2">
              {people.map((person, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={person.name}
                    onChange={e => updatePerson(i, 'name', e.target.value)}
                    className="input-field flex-1 py-2 text-sm"
                    placeholder={`Person ${i + 1}`}
                  />
                  <button
                    onClick={() => updatePerson(i, 'paid', !person.paid)}
                    className={`text-xs px-2 py-2 rounded-lg flex-shrink-0 transition-all ${person.paid ? 'bg-green-100 dark:bg-green-500/20 text-green-600' : 'bg-black/5 dark:bg-white/5 text-[var(--text-muted)]'}`}
                  >
                    {person.paid ? '✓ Paid' : 'Owes'}
                  </button>
                  {i > 0 && (
                    <button onClick={() => removePerson(i)} className="text-red-400 text-sm px-1">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {perPerson > 0 && (
            <div className="bg-green-50 dark:bg-green-500/10 rounded-xl p-3 text-center">
              <p className="text-xs text-[var(--text-muted)]">Each person pays</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">{formatCurrency(perPerson)}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {people.filter(p => !p.paid).length} owe{people.filter(p => !p.paid).length !== 1 ? '' : 's'} you
              </p>
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={!total || !perPerson || saved}
            className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${saved ? 'bg-green-400 text-white' : 'btn-primary'} disabled:opacity-40`}
          >
            {saved ? '✓ Saved!' : 'Save Split & Add My Share'}
          </button>
        </div>
      </div>
    </div>
  );
}
