import { useState } from 'react';
import QuickAdd from './QuickAdd';

export default function FloatingAddButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Overlay + modal */}
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end sm:justify-center items-center p-4 sm:p-0" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md sm:mx-auto" onClick={e => e.stopPropagation()}>
            <QuickAdd onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300 ${
          open
            ? 'bg-[#1A1A1A] dark:bg-[#F0EDE8] rotate-45 scale-95'
            : 'bg-green-400 hover:bg-green-500 scale-100 hover:scale-105 active:scale-95'
        }`}
        aria-label="Add expense"
      >
        <svg
          width="22" height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke={open ? 'white' : '#0F0F0F'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-300"
        >
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </>
  );
}
