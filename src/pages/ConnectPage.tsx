import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CustomConnectButton } from '@/components/CustomConnectButton';
import { PublicLayout } from '@/components/public/PublicLayout';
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
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-12 sm:py-20">
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
          <h1 className="text-2xl font-semibold text-primary-text">Connect your wallet</h1>
          <p className="mt-3 mb-6 text-sm leading-relaxed">
            Your wallet signs you in and protects your file keys. Blaut never asks for your recovery phrase. You need a
            wallet set to the Sepolia test network.
          </p>
          <CustomConnectButton />
        </div>
        <p className="mt-6 text-sm text-center">
          No wallet?{' '}
          <Link to="/demo" className="text-primary underline">
            Try the demo
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
};
