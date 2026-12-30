import React, { useEffect } from 'react';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import logo from '../../assets/img/logo.png';
import WelcomeIllustration from '../../assets/img/WelcomeIllustration.svg';
import LightWelcomeIllustration from '../../assets/img/LightWelcomeIllustration.svg';
import { useTheme } from '../ThemeProvider';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-8 relative animate-in fade-in zoom-in duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-accent rounded-lg transition-colors cursor-pointer"
        >
          <Icon icon={Cancel01Icon} className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-5">
          <img src={logo} alt="Blault" className="w-12 h-12" />
          <span className="text-2xl font-semibold text-primary-text">Blault</span>
        </div>

        {/* Title */}
        <h2 className="text-[24px] font-semibold text-center text-primary-text mb-1">
          Your vault is ready
        </h2>

        {/* Subtitle */}
        <p className="text-center text-muted-foreground mb-8 text-[14px]">
          Files you add are encrypted before they are uploaded.
        </p>

        {/* Illustration */}
        <div className="mb-8 px-4">
          <img src={theme === 'dark' ? WelcomeIllustration : LightWelcomeIllustration} alt="Welcome Illustration" />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 px-6 rounded-lg font-semibold transition-colors cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};
