import React, { useEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  onUndo: (id: string) => void;
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss, onUndo }) => {
  return (
    <div className={`fixed ${toasts[0]?.costUpdate?.showAbove ? 'top-16' : 'app-toast md:bottom-4'} right-0 z-[80] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none`}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onUndo={onUndo} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<Omit<ToastProps, 'toasts'> & { toast: ToastMessage }> = ({
  toast, onUndo,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.undoId ? 6500 : toast.type === 'warning' ? 5000 : toast.type === 'info' ? 2400 : 1800);
    return () => clearTimeout(timer);
  }, [toast.id, toast.type, toast.undoId, onDismiss]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-600 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
  };

  const bgStyles = {
    success: 'bg-white border-emerald-200 text-slate-800 shadow-lg shadow-emerald-500/10',
    info: 'bg-white border-blue-200 text-slate-800 shadow-lg shadow-blue-500/10',
    warning: 'bg-white border-amber-200 text-slate-800 shadow-lg shadow-amber-500/10',
  };

  const currentType = toast.type || 'success';

  return (
    <div
      className={`pointer-events-auto flex items-center gap-2 p-2.5 rounded-xl border ${bgStyles[currentType]} transition-all animate-in fade-in slide-in-from-bottom-2 duration-200`}
      role="alert"
    >
      {icons[currentType]}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight truncate">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-slate-600 mt-0.5 leading-normal">{toast.description}</p>
        )}
      </div>
      {toast.undoId && <button className="min-h-11 shrink-0 font-bold text-sm text-emerald-800" onClick={() => onUndo(toast.undoId!)}>실행 취소</button>}
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-slate-500 hover:text-slate-600 min-h-11 px-2 -mr-1 -mt-1 rounded-md"
        aria-label="닫기"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
