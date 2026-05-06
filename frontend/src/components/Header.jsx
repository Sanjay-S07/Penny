import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { expensesApi } from '../utils/api';
import AuthModal from './AuthModal';
import SettingsPanel from './SettingsPanel';
import SplitExpense from './SplitExpense';
import UpiImport from './UpiImport';

export default function Header() {
  const { darkMode, toggleDark, user, logout, dailyLimit } = useApp();
  const [showAuth, setShowAuth] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSplit, setShowSplit] = useState(false);
  const [showUpi, setShowUpi] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleExport = async () => {
    await expensesApi.exportCsv();
    setMenuOpen(false);
  };

  const menuItems = [
    { icon: '⚙️', label: 'Settings', action: () => { setShowSettings(true); setMenuOpen(false); } },
    { icon: '🔀', label: 'Split expense', action: () => { setShowSplit(true); setMenuOpen(false); } },
    { icon: '📲', label: 'Import UPI SMS', action: () => { setShowUpi(true); setMenuOpen(false); } },
    { icon: '📥', label: 'Export CSV', action: handleExport },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-sm">
              <span className="text-xs font-bold text-white">P</span>
            </div>
            <h1 className="font-display text-lg font-semibold text-[var(--text)]">Penny</h1>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={toggleDark} className="btn-ghost p-2 rounded-xl" aria-label="Toggle dark mode">
              {darkMode ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen(m => !m)}
                className="btn-ghost p-2 rounded-xl flex items-center gap-1.5 text-sm font-medium"
              >
                {user ? (
                  <span className="w-6 h-6 rounded-full bg-green-400/20 text-green-500 dark:text-green-400 text-xs font-bold flex items-center justify-center">
                    {user.email[0].toUpperCase()}
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)] text-xs">Menu</span>
                )}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 card p-1.5 animate-scale-in z-50">
                  {menuItems.map(item => (
                    <button key={item.label} onClick={item.action}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2">
                      <span>{item.icon}</span> {item.label}
                    </button>
                  ))}
                  <hr className="my-1 border-[var(--border)]" />
                  {user ? (
                    <button onClick={() => { logout(); setMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                      Sign out
                    </button>
                  ) : (
                    <button onClick={() => { setShowAuth(true); setMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors">
                      Sign in / Register
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {menuOpen && <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
      {showSplit && <SplitExpense onClose={() => setShowSplit(false)} />}
      {showUpi && <UpiImport onClose={() => setShowUpi(false)} />}
    </>
  );
}
