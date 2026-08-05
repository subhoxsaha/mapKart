'use client';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface Props {
  title?: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  deleting?: boolean;
}

export default function DeleteConfirmModal({ title = "Delete Shop?", message, onConfirm, onCancel, deleting }: Props) {
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onCancel}>
      <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[400px] p-6 text-center space-y-4 border border-slate-100" onClick={e => e.stopPropagation()}>
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto shadow-inner border border-red-100">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-lg font-bold font-[var(--font-syne)] text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onCancel} disabled={deleting}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={deleting}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-red-500/20">
            <Trash2 className="w-3.5 h-3.5" />
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
