import { useApp } from '../context/AppContext';

export default function Snackbar() {
  const { snackbar, hideSnackbar } = useApp();

  if (!snackbar) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="flex items-center gap-3 bg-[#1A1A1A] dark:bg-[#F0EDE8] text-white dark:text-[#1A1A1A] px-4 py-3 rounded-2xl shadow-lg text-sm font-medium max-w-xs">
        <span className="flex-1">{snackbar.message}</span>
        {snackbar.action && (
          <button
            onClick={() => {
              snackbar.onAction?.();
              hideSnackbar();
            }}
            className="text-green-400 dark:text-green-600 font-semibold text-sm ml-1 flex-shrink-0"
          >
            {snackbar.action}
          </button>
        )}
        <button onClick={hideSnackbar} className="opacity-50 hover:opacity-100 ml-1 flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
