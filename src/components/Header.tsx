import React, { useState, useRef } from 'react';
import { useAccount } from 'wagmi';
import { 
  Search01Icon,
  Notification02Icon,
  Moon02Icon,
  Sun03Icon,
  ArrowDown01Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useTheme } from './ThemeProvider';
import { UserSettingsModal } from './modals';

interface HeaderProps { 
  title?: string;  
  showSearch?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title = 'Home', showSearch = true }) => {
  const { address } = useAccount();
  const { theme, setTheme } = useTheme();
  const [showUserSettings, setShowUserSettings] = useState(false);
  const userButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
    <header className="sticky top-0 z-20 bg-background ps-2 px-18 py-0 md:ps-14 md:py-2 lg:pt-3 border-b border-border">
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-center gap-4 w-full">
          <h1 className="text-xl font-semibold text-foreground ml-16 lg:ml-0 overflow-ellipsis whitespace-nowrap">{title}</h1>
          
          {/* Search */}
          {showSearch && (
            <div className="relative hidden md:block w-full">
              <Icon icon={Search01Icon} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search files..."
                className="pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
          >
            {theme === 'dark' ? (
              <Icon icon={Sun03Icon} className="w-5 h-5 text-foreground" />
            ) : (
              <Icon icon={Moon02Icon} className="w-5 h-5 text-foreground" />
            )}
          </button>

          {/* Notifications */}
          <button className="p-2 hover:bg-accent rounded-lg transition-colors relative">
            <Icon icon={Notification02Icon} className="w-5 h-5 text-foreground" />
          </button>

          {/* User Profile */}
          {address && (
            <button
              ref={userButtonRef}
              onClick={() => setShowUserSettings(true)}
              className="flex items-center gap-2 hover:bg-accent rounded-lg px-3 py-2 transition-colors"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary-foreground">
                  {address.slice(2, 4).toUpperCase()}
                </span>
              </div>
              <Icon icon={ArrowDown01Icon} className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>
    </header>

    {/* User Settings Modal */}
    <UserSettingsModal
      isOpen={showUserSettings}
      onClose={() => setShowUserSettings(false)}
      buttonRef={userButtonRef}
    />
    </>
  );
};
