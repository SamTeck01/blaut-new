import React, { useRef, useState } from 'react';
import { useAccount } from 'wagmi';
import { ThemeToggle, TopBar } from './TopBar';
import { UserSettingsModal } from './modals';

interface HeaderProps {
  title?: string;
  search?: string;
  onSearchChange?: (value: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ title = 'Home', search, onSearchChange }) => {
  const { address } = useAccount();
  const [showUserSettings, setShowUserSettings] = useState(false);
  const accountRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <TopBar
        ref={accountRef}
        title={title}
        search={search}
        onSearchChange={onSearchChange}
        initials={address?.slice(2, 4).toUpperCase()}
        onAccount={() => setShowUserSettings(true)}
        hideTitleOnPhone={title === 'Home'}
      >
        <ThemeToggle />
      </TopBar>
      <UserSettingsModal isOpen={showUserSettings} onClose={() => setShowUserSettings(false)} buttonRef={accountRef} />
    </>
  );
};
