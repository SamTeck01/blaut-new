import React, { useState } from 'react';
import { Settings02Icon, Logout03Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useAccount, useDisconnect } from 'wagmi';

interface UserSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement>;
}

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  isOpen,
  onClose,
  buttonRef,
}) => {
  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = () => {
    disconnect();
    onClose();
  };

  const getPosition = () => {
    if (!buttonRef?.current)
      return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    const rect = buttonRef.current.getBoundingClientRect();
    return {
      top: `${rect.bottom + 8}px`,
      right: `${window.innerWidth - rect.right}px`,
    };
  };

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div
        className="absolute bg-card dark:bg-[#1a1a1a] rounded-2xl shadow-xl w-full max-w-[320px] border border-border text-foreground"
        style={getPosition()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* User Info Header */}
        <div className="p-4 border-b border-border/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              {address ? address.slice(2, 4).toUpperCase() : 'BK'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">
                {address ? address : '0x742d35cc8834c0532925...'}
              </p>
            </div>
            <button
              onClick={handleCopyAddress}
              className="p-2 hover:bg-accent/50 rounded-lg transition-colors"
              title="Copy address"
            >
              {copied ? (
                <Icon icon={Tick02Icon} className="w-4 h-4 text-green-500" />
              ) : (
                <Icon icon={Copy01Icon} className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Settings Section */}
        <div className="p-2">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-accent/50 rounded-lg transition-colors text-left">
            <Icon icon={Settings02Icon} className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-medium">Settings</span>
          </button>
        </div>

        {/* Logout Section */}
        <div className="p-2 border-t border-border/20">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-destructive/10 rounded-lg transition-colors text-left text-destructive"
          >
            <Icon icon={Logout03Icon} className="w-5 h-5" />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
