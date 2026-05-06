import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import FloatingAddButton from './components/FloatingAddButton';
import Snackbar from './components/Snackbar';

function AppContent() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Header />

      <main className="max-w-2xl mx-auto px-4 pb-28 space-y-5">
        <div className="pt-2 pb-1 animate-fade-in">
          <h2 className="font-display text-3xl font-light text-[var(--text)] leading-tight">
            Your money,<br />
            <span className="text-green-400">simplified.</span>
          </h2>
        </div>

        <Dashboard />
        <ExpenseList />
      </main>

      <FloatingAddButton />
      <Snackbar />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
