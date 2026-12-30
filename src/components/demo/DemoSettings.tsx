import { Copy01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../ThemeProvider';
import { fieldClass } from '../ui/Dialog';
import { ACCOUNT } from './data';
import { THEMES } from './panels';

const TABS = ['General', 'Security', 'Notifications', 'Preferences', 'Help'] as const;
const button = 'inline-flex items-center gap-2 min-h-10 px-3.5 rounded-lg border border-border bg-background text-sm cursor-pointer';
export const tabClass = (active: boolean) =>
  `inline-flex items-center justify-center gap-3 min-h-11 px-3 lg:px-4 rounded-lg border text-sm lg:text-base whitespace-nowrap cursor-pointer ${
    active ? 'bg-primary/10 text-primary border-primary/15' : 'bg-background border-border hover:bg-primary/5'
  }`;

const Row: React.FC<{ title: string; body: string; children?: React.ReactNode }> = ({ title, body, children }) => (
  <div className="py-8 lg:py-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-border">
    <div className="min-w-0 max-w-xl">
      <h2 className="text-lg lg:text-xl text-primary-text">{title}</h2>
      <p className="text-sm">{body}</p>
    </div>
    {children}
  </div>
);

const ThemeArt: React.FC<{ value: string }> = ({ value }) => (
  <span className="flex h-24 rounded overflow-hidden">
    {(value === 'system' ? ['light', 'dark'] : [value]).map((mode) => {
      const [page, block] = mode === 'dark' ? ['bg-[#333]', 'bg-[#07070f]'] : ['bg-[#d6d6d6]', 'bg-[#b1b1b1]'];
      return (
        <span key={mode} className={`flex-1 flex gap-1.5 ${page}`}>
          <span className={`w-1/4 ${block}`} />
          <span className="flex-1 grid grid-cols-3 grid-rows-3 gap-1 py-2 pr-2">
            <span className={`col-span-2 row-span-2 rounded-sm ${block}`} />
            <span className={`row-span-2 rounded-sm ${block}`} />
            <span className={`rounded-sm ${block}`} />
            <span className={`col-span-2 rounded-sm ${block}`} />
          </span>
        </span>
      );
    })}
  </span>
);

export const DemoSettings: React.FC<{ onNotice: (text: string) => void }> = ({ onNotice }) => {
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<(typeof TABS)[number]>('General');
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessions, setSessions] = useState(2);
  const save = (
    <div className="pt-8 text-right">
      <button
        onClick={() => onNotice('Saved for this visit. The demo resets when you reload.')}
        className="min-h-11 px-4 rounded-md bg-primary text-white font-medium hover:bg-primary/90 cursor-pointer"
      >
        Save Changes
      </button>
    </div>
  );
  const select = (label: string, options: string[]) => (
    <select aria-label={label} className={`${button} pr-8 text-primary-text`}>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2 lg:gap-5 mb-2 lg:mb-4">
        {TABS.map((name) => (
          <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)} className={tabClass(tab === name)}>
            {name}
          </button>
        ))}
      </div>

      {tab === 'General' && (
        <>
          <Row title="Avatar" body="Your profile picture on shared files.">
            <img src={ACCOUNT.avatar} alt="" className="w-15 h-15 rounded-lg" />
          </Row>
          <Row title="Full name" body="This name appears on your shared files and activity logs.">
            <input aria-label="Full name" defaultValue={ACCOUNT.name} className={`${fieldClass} sm:w-103`} />
          </Row>
          <Row title="Email" body="Used to receive important notifications.">
            <input aria-label="Email" type="email" defaultValue={ACCOUNT.email} className={`${fieldClass} sm:w-103`} />
          </Row>
          <Row title="Wallet Address" body="Your connected wallet for authentication and encrypted transactions.">
            <div className="flex gap-3 w-full sm:w-103">
              <input aria-label="Wallet address" readOnly value={ACCOUNT.address} className={`${fieldClass} min-w-0 truncate`} />
              <button
                aria-label="Copy wallet address"
                onClick={() => navigator.clipboard.writeText(ACCOUNT.address).then(() => onNotice('Address copied.'), () => {})}
                className="w-11 h-11 shrink-0 flexCenter rounded-lg border border-border text-primary cursor-pointer"
              >
                <Icon icon={Copy01Icon} className="w-5 h-5" />
              </button>
            </div>
          </Row>
          <Row title="Theme" body="Switch between light and dark modes for your workspace.">
            <div className="grid grid-cols-3 gap-3 w-full sm:w-121">
              {THEMES.map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={theme === value}
                  onClick={() => setTheme(value)}
                  className={`rounded-lg border bg-card p-2 text-left cursor-pointer ${theme === value ? 'border-primary' : 'border-border'}`}
                >
                  <ThemeArt value={value} />
                  <span className="mt-2 flex items-center gap-2 text-xs text-primary-text">
                    <span className={`w-3 h-3 shrink-0 rounded-full border ${theme === value ? 'border-primary bg-primary' : 'border-foreground'}`} />
                    <span className="truncate">{label}</span>
                  </span>
                </button>
              ))}
            </div>
          </Row>
          {save}
        </>
      )}

      {tab === 'Security' && (
        <>
          <Row title="2-factor authentication" body="Add an extra layer of security to protect your account.">
            <button role="switch" aria-checked={twoFactor} onClick={() => setTwoFactor(!twoFactor)} className={button}>
              <span className={`w-7 h-4 rounded-full p-0.5 ${twoFactor ? 'bg-primary' : 'bg-foreground'}`}>
                <span className={`block w-3 h-3 rounded-full bg-white transition-transform ${twoFactor ? 'translate-x-3' : ''}`} />
              </span>
              {twoFactor ? 'Enabled' : 'Enable'}
            </button>
          </Row>
          <Row title="Session Management" body="View and manage all active logins on your account.">
            <button onClick={() => setSessions(1)} disabled={sessions === 1} className={`${button} disabled:opacity-50`}>
              Revoke all session
            </button>
            <table className="w-full text-sm text-left bg-card rounded-lg text-primary-text">
              <thead>
                <tr className="text-foreground">
                  {['Session', 'Location', 'Most recent activity'].map((head) => (
                    <th key={head} className="font-normal p-3 lg:px-7 lg:py-4 border-b border-border">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Current session', '2 hours ago'].slice(0, sessions).map((when) => (
                  <tr key={when}>
                    <td className="p-3 lg:px-7 lg:py-4">Chrome on Windows</td>
                    <td className="p-3 lg:px-7 lg:py-4">Ilorin, Kwara State, Nigeria</td>
                    <td className="p-3 lg:px-7 lg:py-4">{when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Row>
          <Row title="Delete Account" body="Permanently remove your account and all associated data.">
            <button onClick={() => onNotice('There is no account to delete in the demo.')} className={`${button} text-destructive`}>
              <Icon icon={Delete02Icon} className="w-4 h-4" />
              Delete Account
            </button>
          </Row>
        </>
      )}

      {tab === 'Notifications' && (
        <div className="pt-8">
          <h2 className="text-lg lg:text-xl text-primary-text">Email notification</h2>
          <p className="text-sm">Choose which activities you want to be notified about by email.</p>
          <div className="mt-6 space-y-2">
            {['File uploads', 'Comments & mentions', 'Shares & requests', 'Space activity updates'].map((label) => (
              <label key={label} className="flex items-center gap-3 min-h-10 text-primary-text cursor-pointer w-fit">
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-primary" />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'Preferences' && (
        <>
          <Row title="Upload location" body="Select where new files should be saved by default.">
            {select('Upload location', ['My Vault', 'Medical', 'Property', 'Family'])}
          </Row>
          <Row title="Who has access" body="Control who can view or collaborate on your files.">
            {select('Who has access', ['Only people I add', 'Anyone with the link'])}
          </Row>
          <Row title="What people can do" body="Set permissions for collaborators — viewer, commentor, or editor.">
            {select('What people can do', ['Viewer', 'Commentor', 'Editor'])}
          </Row>
          {save}
        </>
      )}

      {tab === 'Help' && (
        <Row title="How Blault works" body="What happens when you add a file, and how emergency access is set up.">
          <Link to="/how-it-works" className={`${button} text-primary`}>
            Read the guide
          </Link>
        </Row>
      )}
    </div>
  );
};
