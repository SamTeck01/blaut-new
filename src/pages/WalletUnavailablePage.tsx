import { Link } from 'react-router-dom';
import { AuthCard } from '../components/public/AuthCard';
import { buttonPrimary } from '../components/public/PublicLayout';

/** Shown in place of the wallet app when the storage keys are not set on this deployment. */
export const WalletUnavailablePage: React.FC = () => (
  <AuthCard
    title="Wallet sign-in is not available yet"
    body="The live vault still has to be connected to file storage. The demo shows the same screens with sample files."
  >
    <Link to="/demo" className={`${buttonPrimary} w-full`}>
      Open the demo
    </Link>
    <Link to="/" className="mt-4 inline-flex items-center min-h-11 text-primary hover:underline">
      Back to home
    </Link>
  </AuthCard>
);
