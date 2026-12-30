import React from 'react';
import { File01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

interface UploadSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement>;
}

export const UploadSourceModal: React.FC<UploadSourceModalProps> = ({
  isOpen,
  onClose,
  onSelectFile,
  buttonRef,
}) => {
  if (!isOpen) return null;

  const handleSelectFile = () => {
    onSelectFile();
    onClose();
  };

  const getPosition = () => {
    if (!buttonRef?.current) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    const rect = buttonRef.current.getBoundingClientRect();
    return {
      top: `${rect.bottom + 8}px`,
      left: `${rect.left}px`,
    };
  };

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div
        className="absolute bg-card dark:bg-[#1a1a1a] rounded-2xl shadow-xl w-full max-w-[240px] border border-border text-foreground"
        style={getPosition()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2">
          {/* File */}
          <button
            onClick={handleSelectFile}
            className="w-full flex items-center gap-3 px-3 py-3 hover:bg-accent/50 rounded-lg transition-colors text-left"
          >
            <Icon icon={File01Icon} className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-medium">Upload File</span>
          </button>
        </div>
      </div>
    </div>
  );
};
