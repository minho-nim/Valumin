import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface SheetProps {
  titleId: string;
  onClose: () => void;
  children: ReactNode;
  className: string;
  dismissOnBackdrop?: boolean;
}

export function Sheet({ titleId, onClose, children, className, dismissOnBackdrop }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('#' + titleId)?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({preventScroll: true});
    };
  }, [titleId]);

  return (
    <dialog ref={ref} className={'modal-sheet ' + className} aria-labelledby={titleId}
      onClick={e => {
        if (!dismissOnBackdrop || e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) onClose();
      }}
      onCancel={e => { e.preventDefault(); e.stopPropagation(); onClose(); }}
      onKeyDown={e => {
        if (e.key !== 'Tab' || e.defaultPrevented || (e.target as Element).closest('dialog') !== e.currentTarget) return;
        const targets = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(
          'button:enabled, input:enabled, select:enabled, textarea:enabled, summary, a[href], [tabindex="0"]'
        )).filter(el => el.getClientRects().length);
        const first = targets[0], last = targets.at(-1);
        const current = document.activeElement;
        if (e.shiftKey && (current === first || current?.id === titleId)) {
          e.preventDefault(); last?.focus();
        } else if (!e.shiftKey && current === last) {
          e.preventDefault(); first?.focus();
        }
      }}>
      {children}
    </dialog>
  );
}
