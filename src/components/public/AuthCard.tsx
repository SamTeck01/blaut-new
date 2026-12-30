import { Link } from 'react-router-dom';
import darkArt from '../../assets/img/DarkConnectWallet.svg';
import lightArt from '../../assets/img/LightConnectWallet.svg';
import logo from '../../assets/img/logo.png';
import { useTheme } from '../ThemeProvider';
import { ThemeToggle } from '../TopBar';

/** The centred card on a soft gradient used for signing in. */
export const AuthCard: React.FC<{ title: string; body: string; children: React.ReactNode }> = ({ title, body, children }) => {
  const { theme } = useTheme();
  return (
    <div className="brand-gradient min-h-dvh flexCenter p-4">
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>
      <main className="w-full max-w-150 rounded-3xl bg-card px-6 py-10 sm:px-12 sm:py-12 text-center">
        <Link to="/" className="inline-flex items-center gap-3 min-h-11 text-2xl font-semibold text-primary-text">
          <img src={logo} alt="" className="w-11 h-11" />
          Blault
        </Link>
        <h1 className="mt-5 text-2xl sm:text-3xl font-semibold text-primary-text text-balance">{title}</h1>
        <p className="mt-3">{body}</p>
        <img src={theme === 'dark' ? darkArt : lightArt} alt="" className="mx-auto my-8 h-40 sm:h-48 max-w-full" />
        {children}
      </main>
    </div>
  );
};
