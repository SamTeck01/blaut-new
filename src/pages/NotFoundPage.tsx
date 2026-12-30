import { Link } from 'react-router-dom';
import { PublicLayout, buttonPrimary } from '../components/public/PublicLayout';

export const NotFoundPage: React.FC = () => (
  <PublicLayout>
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-3xl font-semibold text-primary-text">Page not found</h1>
      <p className="mt-3">This address does not match any page on Blault.</p>
      <Link to="/" className={`${buttonPrimary} mt-8`}>
        Go to the home page
      </Link>
    </div>
  </PublicLayout>
);
