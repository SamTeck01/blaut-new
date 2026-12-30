import { Link } from 'react-router-dom';
import { Alert01Icon, File01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { EmergencySteps } from '../components/public/EmergencySteps';
import { PublicLayout, buttonPrimary, buttonSecondary } from '../components/public/PublicLayout';
import { demoFiles, formatSize } from '../components/public/demoData';

const facts = [
  {
    title: 'Encrypted before upload',
    body: 'Each file is encrypted in your browser with its own key. Storage only receives the encrypted copy.',
  },
  {
    title: 'Your wallet is your login',
    body: 'There is no password to remember. A crypto wallet signs you in and protects your file keys.',
  },
  {
    title: 'Permissions on a public record',
    body: 'File ownership and changes to access are written to a smart contract, so they can be checked later.',
  },
];

const Preview = () => (
  <figure className="rounded-xl border border-border bg-card overflow-hidden">
    <figcaption className="flex items-center justify-between px-4 py-3 border-b border-border">
      <span className="text-sm font-medium text-primary-text">My vault</span>
      <span className="text-xs font-medium px-2 py-1 rounded bg-accent text-accent-foreground">Demo data</span>
    </figcaption>
    <ul className="divide-y divide-border">
      {demoFiles.map((file) => (
        <li key={file.id} className="flex items-center gap-3 px-4 py-4">
          <Icon icon={File01Icon} className="w-5 h-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-primary-text truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatSize(file.size)}, added {file.added}
            </p>
          </div>
          {file.emergency && (
            <span className="inline-flex items-center gap-1 text-xs text-primary">
              <Icon icon={Alert01Icon} className="w-3.5 h-3.5" />
              Emergency
            </span>
          )}
        </li>
      ))}
    </ul>
  </figure>
);

export const LandingPage: React.FC = () => (
  <PublicLayout>
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-20 grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
      <div>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-primary-text leading-tight text-balance">
          Private file storage, with a plan for emergencies
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-relaxed max-w-xl">
          Keep important documents encrypted, and choose who should be able to reach them if something happens to you.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link to="/demo" className={buttonPrimary}>
            Try the demo
          </Link>
          <Link to="/how-it-works" className={buttonSecondary}>
            See how it works
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">The demo needs no wallet and no account.</p>
      </div>
      <Preview />
    </section>

    <section className="border-y border-border bg-card">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h2 className="text-2xl font-semibold text-primary-text">How your files are protected</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.title}>
              <h3 className="font-medium text-primary-text">{fact.title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{fact.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <h2 className="text-2xl font-semibold text-primary-text">Emergency access</h2>
      <p className="mt-2 mb-8 max-w-2xl leading-relaxed">
        Decide in advance which files matter in an emergency, and who should have them.
      </p>
      <EmergencySteps />
    </section>
  </PublicLayout>
);
