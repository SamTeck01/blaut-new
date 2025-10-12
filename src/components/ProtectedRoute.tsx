import { Navigate, useLocation } from 'react-router-dom';
import { Loading03Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { address, isConnected, isConnecting, isReconnecting } = useAccount();
  const location = useLocation();
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasChecked(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const isLoading = !hasChecked || isConnecting || isReconnecting;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin text-primary" />
          <div className="text-center">
            <p className="text-foreground font-medium">Connecting wallet...</p>
            <p className="text-muted-foreground text-sm mt-1">Please wait while we verify your connection</p>
          </div>
        </div>
      </div>
    );
  }

  // Only redirect after we've given wagmi time to check and we're sure user isn't connected
  if (!isConnected || !address) {
    return <Navigate to="/connect" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
