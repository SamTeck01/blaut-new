import { forwardRef } from 'react';
import { ArrowDown01Icon, Moon02Icon, Search01Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useTheme } from './ThemeProvider';

interface TopBarProps {
  title: React.ReactNode;
  /** On phones the first screen has no title, as in the design. */
  hideTitleOnPhone?: boolean;
  /** Pass both to show a search box that filters the page's files. */
  search?: string;
  onSearchChange?: (value: string) => void;
  avatar?: string;
  initials?: string;
  onAccount?: () => void;
  /** Buttons between the search box and the account. */
  children?: React.ReactNode;
}

export const barButton =
  'relative w-10 h-10 shrink-0 flexCenter rounded-full lg:rounded-[5px] bg-background lg:bg-card max-lg:border border-border hover:bg-primary/10 cursor-pointer';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={barButton}
    >
      <Icon icon={isDark ? Sun03Icon : Moon02Icon} className="w-6 h-6" />
    </button>
  );
};

export const TopBar = forwardRef<HTMLButtonElement, TopBarProps>(
  ({ title, hideTitleOnPhone, search = '', onSearchChange, avatar, initials, onAccount, children }, accountRef) => (
    <header className="sticky top-0 z-20 bg-card lg:bg-background px-4 sm:px-6 lg:px-10 2xl:px-25 pt-5 lg:pt-6 tall:lg:pt-13 pb-4 flex flex-wrap items-center gap-4 lg:gap-x-8">
      <h1
        className={`order-last lg:order-first w-full lg:w-auto lg:max-w-[40%] truncate text-xl lg:text-2xl font-medium ${
          hideTitleOnPhone ? 'max-lg:sr-only' : ''
        }`}
      >
        {title}
      </h1>
      {onSearchChange ? (
        <div className="order-2 relative flex-1 min-w-0 lg:max-w-[573px]">
          <Icon icon={Search01Icon} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search files…"
            aria-label="Search files"
            className="w-full h-10 pl-11.5 pr-4 rounded-full lg:rounded-lg border border-border bg-transparent text-base lg:text-sm text-primary-text placeholder:text-foreground"
          />
        </div>
      ) : (
        <span className="order-2 flex-1" />
      )}
      <div className="order-3 lg:ml-auto flex gap-2">{children}</div>
      {(avatar || initials) && (
        <button
          ref={accountRef}
          onClick={onAccount}
          aria-label="Account"
          className="order-1 lg:order-4 lg:-ml-4 shrink-0 flex items-center gap-1.5 cursor-pointer"
        >
          {avatar ? (
            <img src={avatar} alt="" className="w-10 h-10 rounded-full lg:rounded-lg object-cover" />
          ) : (
            <span className="w-10 h-10 flexCenter rounded-full lg:rounded-lg bg-primary text-white text-sm font-semibold">{initials}</span>
          )}
          <Icon icon={ArrowDown01Icon} className="hidden lg:block w-6 h-6" />
        </button>
      )}
    </header>
  )
);
