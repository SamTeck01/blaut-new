import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAuth } from '../lib/hooks/useAuth';
import noisyGradient from '../assets/img/noisy-gradients.png'
import logo from '../assets/img/logo.png';
import metamasklogo from '../assets/img/metamask.png';
import blockdaglogo from '../assets/img/blockdag.png'

export const ConnectPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);
  const [selectedWallet, setSelectedWallet] = useState<string>('blockdag');

  const wallets = [
    {
      id: 'blockdag',
      name: 'BlockDAG Wallet',
      icon: blockdaglogo, // Replace with actual path
    },
    {
      id: 'metamask',
      name: 'Metamask',
      icon: metamasklogo, // Replace with actual path
    },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" style={{ backgroundImage: `url(${noisyGradient})` }}>
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="flexCenter flex-row gap-3 ">
          <img src={logo} alt="Logo Landscape" className='w-10' />
          <span className='text-card-foreground text-xl font-semibold'>Blault</span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-0.5 overflow-hidden">
          <div className="bg-primary h-full rounded-full transition-all duration-500" style={{width: '33%'}}/>
        </div>

        <div className="flex items-center flex-col">

          <span className='font-semibold text-2xl leading-2.5 tracking-wide text-card-foreground'>Connect your Wallet</span>

          <p className="text-xs text-gray-600 mt-6 mb-6">
            Your wallet keeps your keys safe - we never store them.
          </p>
          <div className='w-full mx-auto rounded-lg space-y-4 mb-6'>
            {wallets.map((wallet) => (
              <div
                key={wallet.id}
                className="flex items-center justify-between py-3"
                onClick={() => setSelectedWallet(wallet.id)}
              >
                <div className="flex items-center space-x-3">
                  <img src={wallet.icon} alt={wallet.name} className="w-8 h-8" />
                  <span className="text-gray-600 font-medium text-[14px]">{wallet.name}</span>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-500 ${
                    selectedWallet === wallet.id
                      ? 'bg-primary !w-2 !h-2 ring-5 ring-primary/50'
                      : 'ring-2 ring-border'
                  }`}
                />
              </div>
            ))}
          </div>
          <ConnectButton />
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-0.5 overflow-hidden"/>

        <div>
          <p className="text-xs text-gray-600 text-center">
            By connecting wallet, you agree to our <span className="text-primary cursor-pointer">Terms of Service</span> and our <span className="text-primary cursor-pointer">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
