import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const styles = {
    success: 'bg-[#427E1F] text-white border-[#559C2A]',
    error: 'bg-[#C04437] text-white border-[#D6584B]',
    info: 'bg-[#2C6B82] text-white border-[#3F89A3]',
  };
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 shrink-0" />,
    info: <Info className="w-5 h-5 shrink-0" />,
  };

  return (
    <div className="no-print fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto z-[100] flex justify-center md:justify-end pointer-events-none">
      <div
        className={`pointer-events-auto animate-pop-in flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl max-w-md w-full md:w-auto ${
          styles[toast.type] || styles.info
        }`}
      >
        {icons[toast.type] || icons.info}
        <p className="text-sm font-semibold leading-snug flex-1">{toast.message}</p>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          aria-label="Tutup notifikasi"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
