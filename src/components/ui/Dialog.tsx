import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import { useEffect, useRef } from 'react';

/** Centred card on larger screens, bottom sheet on phones. */
export const Dialog: React.FC<{
  title: string;
  icon?: IconSvgElement;
  action?: string;
  disabled?: boolean;
  onAction?: () => void;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, icon, action, disabled, onAction, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={title}
      className="m-auto max-sm:mb-0 w-full max-w-150 max-h-[90dvh] rounded-t-[2rem] sm:rounded-xl border border-border bg-popover text-foreground backdrop:bg-black/50"
    >
      <form
        className="px-6 py-8 sm:px-12.5 sm:py-10"
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) onAction?.();
        }}
      >
        <div className="flex items-center gap-3">
          {icon && <Icon icon={icon} className="w-6 h-6 shrink-0 text-primary-text" />}
          <h2 className="flex-1 min-w-0 text-xl font-medium text-primary-text break-words">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-10 h-10 shrink-0 flexCenter rounded-lg bg-background text-primary-text hover:bg-primary/10 cursor-pointer"
          >
            <Icon icon={Cancel01Icon} className="w-6 h-6" />
          </button>
        </div>
        <div className="mt-7">{children}</div>
        {action && (
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="min-h-10 px-5 font-medium text-primary cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={disabled}
              className="min-h-10 px-6 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
            >
              {action}
            </button>
          </div>
        )}
      </form>
    </dialog>
  );
};

export const fieldClass =
  'w-full min-h-11 px-4 rounded-lg border border-border bg-transparent text-base text-primary-text placeholder:text-muted-foreground focus:border-primary focus:outline-none';
