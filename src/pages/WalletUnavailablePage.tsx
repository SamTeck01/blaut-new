import { Link } from 'react-router-dom';
import { PublicLayout, buttonPrimary, buttonSecondary } from '../components/public/PublicLayout';

/** Shown in place of the wallet app when the storage keys are not set on this deployment. */
export const WalletUnavailablePage: React.FC = () => (
  <PublicLayout>
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight text-primary-text">
        Wallet sign-in is not available on this preview yet
      </h1>
      <p className="mt-4 leading-relaxed">
        The live vault still has to be connected to file storage. Until then, the demo shows the same main features with
        sample files, and nothing you do there is uploaded.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <Link to="/demo" className={buttonPrimary}>
          Try the demo
        </Link>
        <Link to="/" className={buttonSecondary}>
          Back to home
        </Link>
      </div>
    </div>
  </PublicLayout>
);
