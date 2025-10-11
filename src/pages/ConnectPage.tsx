import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/hooks/useAuth';
import { useTheme } from '../components/ThemeProvider';
import noisyGradient from '../assets/img/noisy-gradients.png'
import logo from '../assets/img/logo.png';
import DarkConnectIllustration from '../assets/img/DarkConnectWallet.svg'
import LightConnectIllustration from '../assets/img/LightConnectWallet.svg'
import { CustomConnectButton } from '@/components/CustomConnectButton';

export const ConnectPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" style={{ backgroundImage: `url(${noisyGradient})` }}>
      <div className="max-w-md w-full bg-card rounded-2xl shadow-xl p-8 space-y-6 flexCenter flex-col">
        <div className="flexCenter flex-row gap-3 ">
          <img src={logo} alt="Logo Landscape" className='w-10' />
          <span className='text-primary-text text-xl font-semibold'>Blault</span>
        </div>

        <div className="flex items-center flex-col w-[320px]">

          <span className='font-semibold text-2xl tracking-wide text-primary-text'>Connect your Wallet</span>

          <p className="text-[14px] text-center text-gray-600 mt-2 mb-6">
            Your wallet keeps your keys safe - we never store them.
          </p>
          <div className='w-[250px] mx-auto mb-6'>
            <img src={theme === 'dark' ? DarkConnectIllustration : LightConnectIllustration} alt="Connect Wallet Illustration" className='w-full' />
          </div>
        </div>
        <div className='grid  w-full'>
          <CustomConnectButton />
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
