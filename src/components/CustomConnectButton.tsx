import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';

interface CustomConnectButtonProps {
  children?: React.ReactNode;
}

export const CustomConnectButton: React.FC<CustomConnectButtonProps> = ({ 
  children = "Connect Wallet" 
}) => {
  const { openConnectModal } = useConnectModal();
  const { isConnected } = useAccount();

  if (isConnected) {
    return null; // Or show connected state
  }

  return (
    <button 
      onClick={openConnectModal} 
      className={'w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 px-6 rounded-lg font-semibold transition-colors cursor-pointer'}
      
    >
      {children}
    </button>
  );
};