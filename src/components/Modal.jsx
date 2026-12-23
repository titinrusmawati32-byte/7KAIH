import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1E2E18]/45 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        className={`relative z-10 w-full ${widths[size] || widths.md} bg-[#FBFCF9] border border-[#D4E3C7] rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl max-h-[92vh] flex flex-col animate-pop-in overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E3ECDA] bg-[#F2F7EC]">
          <div>
            <h3 className="text-lg font-black text-[#1E2E18] font-display">{title}</h3>
            {subtitle && <p className="text-xs text-[#5E7254] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-[#D4E3C7] text-[#455C3B] hover:bg-[#E7F0DD] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
