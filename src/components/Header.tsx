import React, { useState, useRef } from 'react';
import { useAccount } from 'wagmi';
import { Search01Icon, Moon02Icon, Sun03Icon, ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useTheme } from './ThemeProvider';
import { UserSettingsModal } from './modals';

interface HeaderProps {
  title?: string;
  /** Pass both to show a search box that filters the page's files. */
  search?: string;
  onSearchChange?: (value: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ title = 'Home', search = '', onSearchChange }) => {
  const { address } = useAccount();
  const { theme, setTheme } = useTheme();
  const [showUserSettings, setShowUserSettings] = useState(false);
  const userButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <header className="sticky top-0 z-20 bg-background border-b border-border pl-16 pr-3 sm:pr-6 lg:px-10">
        <div className="min-h-15 flex items-center justify-between gap-3 lg:gap-6">
          <h1 className="text-lg lg:text-xl font-semibold text-primary-text truncate">{title}</h1>

          {onSearchChange && (
            <div className="relative hidden md:block flex-1 max-w-lg">
              <Icon icon={Search01Icon} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by file name"
                aria-label="Search by file name"
                className="pl-10 pr-4 min-h-10 bg-card border border-border rounded-lg text-sm w-full"
              />
            </div>
          )}

          <div className="flex items-center shrink-0">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-11 h-11 flexCenter hover:bg-accent rounded-lg transition-colors cursor-pointer"
            >
              <Icon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} className="w-5 h-5 text-foreground" />
            </button>

            {address && (
              <button
                ref={userButtonRef}
                onClick={() => setShowUserSettings(true)}
                aria-label="Account"
                className="flex items-center gap-1 min-h-11 px-2 hover:bg-accent rounded-lg transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 bg-primary rounded-full flexCenter text-xs font-semibold text-white">
                  {address.slice(2, 4).toUpperCase()}
                </span>
                <Icon icon={ArrowDown01Icon} className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </header>

      {onSearchChange && (
        <div className="md:hidden px-4 pt-4">
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by file name"
            aria-label="Search by file name"
            className="w-full px-3 min-h-11 bg-card border border-border rounded-lg text-base"
          />
        </div>
      )}

      <UserSettingsModal
        isOpen={showUserSettings}
        onClose={() => setShowUserSettings(false)}
        buttonRef={userButtonRef}
      />
    </>
  );
};
