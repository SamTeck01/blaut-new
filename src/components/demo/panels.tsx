import {
  Alert02Icon,
  ArrowDown01Icon,
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  FavouriteIcon,
  File01Icon,
  Key02Icon,
  Logout02Icon,
  Settings02Icon,
  SquareLock01Icon,
  Sun03Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import { useEffect, useState } from 'react';
import type { Section } from '../Sidebar';
import { useTheme } from '../ThemeProvider';
import { ACCOUNT } from './data';

export const THEMES = [
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['system', 'System default'],
] as const;

/** Closes on Escape or a click outside. */
export const Popover: React.FC<{ className: string; style?: React.CSSProperties; label: string; onClose: () => void; children: React.ReactNode }> = ({
  className,
  style,
  label,
  onClose,
  children,
}) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div
        role="dialog"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
        style={style}
        className={`absolute max-h-[85dvh] overflow-y-auto rounded-xl border border-border bg-popover text-primary-text shadow-xl ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export interface Action {
  icon: IconSvgElement;
  label: string;
  danger?: boolean;
  /** Draw a line above this item. */
  divider?: boolean;
  onSelect: () => void;
}

export const ActionMenu: React.FC<{ at: { top: number; left: number }; items: Action[]; onClose: () => void }> = ({ at, items, onClose }) => (
  <Popover
    label="File actions"
    onClose={onClose}
    className="w-62.5 py-2.5"
    style={{
      top: Math.max(8, Math.min(at.top, window.innerHeight - items.length * 41 - 70)),
      left: Math.max(8, Math.min(at.left - 210, window.innerWidth - 258)),
    }}
  >
    {items.map(({ icon, label, danger, divider, onSelect }) => (
      <button
        key={label}
        onClick={() => {
          onClose();
          onSelect();
        }}
        className={`w-full min-h-10 px-5 flex items-center gap-2.5 text-sm text-left cursor-pointer ${
          danger ? 'text-destructive hover:bg-destructive/10' : 'hover:bg-primary/10'
        } ${divider ? 'border-t border-border mt-1.5 pt-1.5' : ''}`}
      >
        <Icon icon={icon} className="w-5 h-5" />
        {label}
      </button>
    ))}
  </Popover>
);

export const ProfileMenu: React.FC<{ onGo: (section: Section) => void; onExit: () => void; onClose: () => void }> = ({
  onGo,
  onExit,
  onClose,
}) => {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const row = 'w-full min-h-12 px-5 flex items-center gap-2.5 text-left hover:bg-primary/10 cursor-pointer';
  const link = (section: Section, label: string, icon: IconSvgElement, className = '') => (
    <button className={`${row} ${className}`} onClick={() => onGo(section)}>
      <Icon icon={icon} className="w-6 h-6" />
      {label}
    </button>
  );
  return (
    <Popover label="Account menu" onClose={onClose} className="w-75 py-2.5 top-24 left-4 lg:left-auto lg:top-34 lg:right-10 xl:right-16 2xl:right-25">
      <div className="flex items-center gap-2.5 px-5 py-2.5">
        <img src={ACCOUNT.avatar} alt="" className="w-10 h-10 rounded-lg" />
        <div className="flex-1 min-w-0">
          <p>{ACCOUNT.name}</p>
          <p className="text-xs text-foreground truncate">{ACCOUNT.address}</p>
        </div>
        <button
          aria-label="Copy address"
          title={copied ? 'Copied' : 'Copy address'}
          onClick={() => navigator.clipboard.writeText(ACCOUNT.address).then(() => setCopied(true), () => {})}
          className={`w-10 h-10 -mr-2.5 flexCenter cursor-pointer ${copied ? 'text-primary' : ''}`}
        >
          <Icon icon={Copy01Icon} className="w-5 h-5" />
        </button>
      </div>
      <hr className="mx-5 my-2.5" />
      {link('favorites', 'Favorites', FavouriteIcon, 'lg:hidden')}
      {link('trash', 'Trash', Delete02Icon, 'lg:hidden')}
      {link('settings', 'Settings', Settings02Icon)}
      <button className={row} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon icon={Sun03Icon} className="w-6 h-6" />
        <span className="flex-1">Theme</span>
        <Icon icon={ArrowDown01Icon} className={`w-6 h-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open &&
        THEMES.map(([value, label]) => (
          <button
            key={value}
            aria-pressed={theme === value}
            onClick={() => setTheme(value)}
            className={`w-full min-h-10 pl-13.5 pr-5 text-left text-sm hover:bg-primary/10 cursor-pointer ${theme === value ? 'text-primary' : ''}`}
          >
            {label}
          </button>
        ))}
      <hr className="mx-5 my-2.5" />
      <button className={`${row} text-destructive`} onClick={onExit}>
        <Icon icon={Logout02Icon} className="w-6 h-6" />
        Log out
      </button>
    </Popover>
  );
};

const NOTICES: { icon: IconSvgElement; title: string; body: string; when: string; action?: string; go: Section; read?: boolean }[] = [
  { icon: File01Icon, title: 'New File Uploaded', body: 'Medical summary.pdf was uploaded successfully.', when: '10 mins', action: 'View file', go: 'vault' },
  { icon: Key02Icon, title: 'Access Granted', body: 'You granted access to wallet 0x8ba…A72.', when: '20 mins', action: 'Manage Access', go: 'emergency' },
  { icon: SquareLock01Icon, title: 'Access Revoked', body: 'You revoked access for wallet 0x9BC…41a.', when: '1 day', action: 'Manage Access', go: 'emergency', read: true },
  { icon: Alert02Icon, title: 'Security Alert', body: 'Failed login attempt detected for your wallet.', when: '2 days', go: 'settings', read: true },
];

export const Notifications: React.FC<{ allRead: boolean; onReadAll: () => void; onGo: (section: Section) => void; onClose: () => void }> = ({
  allRead,
  onReadAll,
  onGo,
  onClose,
}) => (
  <Popover
    label="Notifications"
    onClose={onClose}
    className="w-[min(25rem,calc(100vw-2rem))] top-24 right-4 lg:top-34 lg:right-10 xl:right-16 2xl:right-25"
  >
    <div className="flex items-center px-6 py-6 border-b border-border">
      <h2 className="flex-1 text-xl font-medium">Notifications</h2>
      <button aria-label="Close" onClick={onClose} className="w-10 h-10 flexCenter rounded-lg bg-background cursor-pointer">
        <Icon icon={Cancel01Icon} className="w-6 h-6" />
      </button>
    </div>
    {[false, true].map((read) => {
      const list = NOTICES.filter((n) => (allRead || !!n.read) === read);
      return (
        list.length > 0 && (
          <section key={String(read)} className="px-6 py-6 border-b border-border last:border-0">
            <div className="flex items-center gap-2.5 text-foreground font-medium">
              <span className={`w-2 h-2 rounded-full ${read ? 'bg-[#28a745]' : 'bg-destructive'}`} />
              <h3 className="flex-1">{read ? 'Read' : 'Unread'}</h3>
              {!read && (
                <button onClick={onReadAll} className="text-xs font-normal text-primary cursor-pointer min-h-8">
                  Mark all as read
                </button>
              )}
            </div>
            <ul className="mt-6 space-y-7">
              {list.map((n) => (
                <li key={n.title} className="flex gap-4">
                  <span className="w-10 h-10 shrink-0 flexCenter rounded-lg bg-background">
                    <Icon icon={n.icon} className="w-6 h-6" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p>{n.title}</p>
                    <p className="text-xs text-foreground truncate" title={n.body}>
                      {n.body}
                    </p>
                  </div>
                  <div className="shrink-0 text-right text-xs">
                    <p className="text-foreground">{n.when}</p>
                    {n.action && (
                      <button
                        onClick={() => onGo(n.go)}
                        className="mt-1.5 min-h-7.5 px-2.5 rounded-[5px] border border-border text-primary cursor-pointer"
                      >
                        {n.action}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      );
    })}
  </Popover>
);
