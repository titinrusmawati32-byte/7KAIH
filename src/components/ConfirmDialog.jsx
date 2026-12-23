import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Konfirmasi',
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  danger = true,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3 items-start mb-5">
        <div
          className={`p-2.5 rounded-2xl shrink-0 ${
            danger ? 'bg-[#FCE8E5] text-[#B83E30]' : 'bg-[#FFF3D1] text-[#8B6200]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#4C5F44] leading-relaxed pt-0.5">{message}</p>
      </div>
      <div className="flex gap-2.5 justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2.5 rounded-full text-xs font-extrabold text-[#495F3F] bg-[#EEF4E8] hover:bg-[#E1ECDA] transition-colors cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          onClick={() => {
            onConfirm?.();
            onClose?.();
          }}
          className={`px-5 py-2.5 rounded-full text-xs font-extrabold text-white transition-colors cursor-pointer ${
            danger ? 'bg-[#C44538] hover:bg-[#AA372B]' : 'bg-[#4E8F25] hover:bg-[#3F781C]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
