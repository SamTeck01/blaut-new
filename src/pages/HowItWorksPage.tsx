import { Link } from 'react-router-dom';
import { EmergencySteps } from '../components/public/EmergencySteps';
import { CONTRACT_URL, PublicLayout, buttonPrimary } from '../components/public/PublicLayout';

const flow = [
  ['You pick a file', 'Files up to 50 MB are accepted.'],
  ['Your browser encrypts it', 'A new AES key is made for that file, on your device.'],
  ['Your wallet protects the key', 'You sign a message, and that signature is used to lock the file key.'],
  ['The encrypted file is stored', 'Storage holds the encrypted file and the locked key. File names and sizes are not encrypted.'],
  ['Ownership is recorded', 'The smart contract saves who owns the file and who has been given access.'],
];

export const HowItWorksPage: React.FC = () => (
  <PublicLayout>
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-14">
      <section>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-primary-text">How Blault works</h1>
        <p className="mt-4 text-base leading-relaxed max-w-2xl">
          What happens when you add a file, and how emergency access is set up.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-primary-text mb-4">When you add a file</h2>
        <ol className="rounded-xl border border-border bg-card divide-y divide-border">
          {flow.map(([title, body], i) => (
            <li key={title} className="flex gap-4 p-4 sm:p-5">
              <span className="text-sm font-medium text-primary tabular-nums w-5 shrink-0">{i + 1}</span>
              <div>
                <h3 className="font-medium text-primary-text">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-primary-text mb-6">Emergency access</h2>
        <EmergencySteps />
      </section>

      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-primary-text">Where the project is today</h2>
        <p className="mt-2 text-sm leading-relaxed">
          Blault is a prototype, and parts of it, including opening files other people share with you, are still being built. Its{' '}
          <a href={CONTRACT_URL} target="_blank" rel="noreferrer" className="text-primary underline">
            smart contract
          </a>{' '}
          runs on Sepolia, an Ethereum test network where transactions use test currency. Please do not store real
          documents in it yet.
        </p>
        <Link to="/demo" className={`${buttonPrimary} mt-5`}>
          Try the demo
        </Link>
      </section>
    </div>
  </PublicLayout>
);
