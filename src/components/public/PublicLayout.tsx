import { Link, NavLink } from 'react-router-dom';
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import logo from '../../assets/img/logo.png';
import { CONTRACT_ADDRESS } from '../../constant/contract';
import { useTheme } from '../ThemeProvider';

export const CONTRACT_URL = `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`;

export const buttonPrimary =
  'inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
export const buttonSecondary =
  'inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-lg border border-border bg-card text-primary-text text-sm font-medium hover:bg-accent transition-colors cursor-pointer';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center min-h-11 text-sm transition-colors ${
    isActive ? 'text-primary font-medium' : 'text-foreground hover:text-primary-text'
  }`;

const NavLinks = () => (
  <>
    <NavLink to="/how-it-works" className={navClass}>
      How it works
    </NavLink>
    <NavLink to="/demo" className={navClass}>
      Demo
    </NavLink>
  </>
);

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-h-11">
            <img src={logo} alt="" className="w-8 h-8" />
            <span className="text-lg font-semibold text-primary-text">Blaut</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-6">
            <nav aria-label="Main" className="hidden sm:flex items-center gap-6">
              <NavLinks />
            </nav>
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-11 h-11 flexCenter rounded-lg hover:bg-accent transition-colors cursor-pointer"
            >
              <Icon icon={isDark ? Sun03Icon : Moon02Icon} className="w-5 h-5" />
            </button>
            <Link to="/connect" className={buttonSecondary}>
              Open app
            </Link>
          </div>
        </div>
        <nav aria-label="Main" className="sm:hidden flex gap-6 px-4 border-t border-border">
          <NavLinks />
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <p>Blaut is a prototype on the Sepolia test network.</p>
          <a
            href={CONTRACT_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center min-h-11 text-primary hover:underline"
          >
            View the smart contract
          </a>
        </div>
      </footer>
    </div>
  );
};
