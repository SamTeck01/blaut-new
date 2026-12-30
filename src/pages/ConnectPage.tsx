import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CustomConnectButton } from '@/components/CustomConnectButton';
import { AuthCard } from '@/components/public/AuthCard';
import { useAuth } from '../lib/hooks/useAuth';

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

  return (
    <AuthCard title="Connect your Wallet" body="Blault never asks for your recovery phrase. Set your wallet to the Sepolia test network.">
      <CustomConnectButton />
      <p className="mt-8 pt-6 border-t border-border text-sm">
        No wallet?{' '}
        <Link to="/demo" className="text-primary underline">
          Try the demo
        </Link>
      </p>
    </AuthCard>
  );
};
