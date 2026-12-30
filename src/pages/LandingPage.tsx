import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import darkConnect from '../assets/img/DarkConnectWallet.svg';
import emergencyArt from '../assets/img/EmergencyAccessIllustration.svg';
import lightConnect from '../assets/img/LightConnectWallet.svg';
import spaceArt from '../assets/img/space.webp';
import { useTheme } from '../components/ThemeProvider';
import { DemoApp } from '../components/demo/DemoApp';
import { EmergencySteps } from '../components/public/EmergencySteps';
import { PublicLayout, buttonPrimary, buttonSecondary } from '../components/public/PublicLayout';
import { FolderCard, TypeIcon } from '../components/ui/vault';

const APP_WIDTH = 1440;
const APP_HEIGHT = 900;

/** The real app screens, scaled to fit and not interactive. Tablets and phones get their own layout, because it follows the window width. */
const AppPreview = () => {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ app: 0, scale: 0 });
  const { app, scale } = size;
  useEffect(() => {
    const measure = () => {
      const width = box.current?.clientWidth ?? 0;
      const app = window.innerWidth >= 1024 ? APP_WIDTH : window.innerWidth >= 640 ? window.innerWidth : width;
      setSize({ app, scale: app ? width / app : 0 });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const large = app >= 640;
  useEffect(() => {
    box.current?.setAttribute('inert', '');
  }, []);

  return (
    <div
      ref={box}
      aria-hidden
      className="max-sm:max-w-[390px] mx-auto rounded-[1.75rem] sm:rounded-2xl overflow-hidden border border-border shadow-2xl shadow-black/20 text-left text-foreground [contain:paint]"
      style={{ height: large ? APP_HEIGHT * scale : 680 }}
    >
      {scale > 0 && (
        <div style={large ? { width: app, transform: `scale(${scale})`, transformOrigin: '0 0' } : undefined}>
          <DemoApp className={large ? 'h-[900px]' : 'h-[680px]'} />
        </div>
      )}
    </div>
  );
};

const Feature: React.FC<{ title: string; body: string; tag?: string; className?: string; children: React.ReactNode }> = ({
  title,
  body,
  tag,
  className = '',
  children,
}) => (
  <article className={`rounded-2xl bg-card p-6 sm:p-8 flex flex-col overflow-hidden ${className}`}>
    <h3 className="text-xl font-medium text-primary-text flex flex-wrap items-center gap-3">
      {title}
      {tag && <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary-text text-xs font-normal">{tag}</span>}
    </h3>
    <p className="mt-2 text-sm leading-relaxed max-w-md">{body}</p>
    {/* A picture of the interface, not controls. */}
    <div aria-hidden {...{ inert: '' }} className="mt-8 flex-1 flex flex-col justify-end">
      {children}
    </div>
  </article>
);

const facts = [
  ['Encrypted before upload', 'Each file is encrypted in your browser with its own key. Storage only receives the encrypted copy.'],
  ['Your wallet is your login', 'There is no password to remember. A crypto wallet signs you in and protects your file keys.'],
  ['Permissions on a public record', 'File ownership and changes to access are written to a smart contract, so they can be checked later.'],
];

const heading = 'text-3xl sm:text-4xl font-semibold text-primary-text text-balance';
const wrap = 'max-w-6xl mx-auto px-4 sm:px-6';

export const LandingPage: React.FC = () => {
  const { theme } = useTheme();
  const noop = () => {};
  return (
    <PublicLayout>
      <section className="brand-gradient px-4 sm:px-6 pt-14 sm:pt-24 text-center overflow-hidden">
        <h1 className="max-w-4xl mx-auto text-4xl sm:text-6xl font-semibold tracking-tight text-primary-text leading-[1.12] text-balance">
          Private file storage, with a plan for emergencies
        </h1>
        <p className="mt-6 mx-auto text-base sm:text-lg max-w-xl">
          Keep important documents encrypted, and choose who should be able to reach them if something happens to you.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3">
          <Link to="/demo" className={buttonPrimary}>
            Try the demo
          </Link>
          <Link to="/how-it-works" className={buttonSecondary}>
            See how it works
          </Link>
        </div>
        <p className="mt-4 text-sm">The demo needs no wallet and no account.</p>
        <div className="mt-12 sm:mt-16 max-w-6xl mx-auto pb-12 sm:pb-20">
          <AppPreview />
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-28`}>
        <h2 className={`${heading} max-w-2xl`}>One vault for the papers that matter</h2>
        <div className="mt-10 grid gap-4 lg:gap-6 lg:grid-cols-5">
          <Feature className="lg:col-span-3" title="Everything in its folder" body="Keep documents, photos, videos and slides together, then find them by name, type or date.">
            <div className="grid sm:grid-cols-2 gap-4 [&>div]:bg-background [&>div>span]:bg-background">
              <FolderCard name="Medical" note="In My Vault" onOpen={noop} />
              <FolderCard name="Property" note="In My Vault" onOpen={noop} />
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              {['a.pdf', 'a.docx', 'a.xlsx', 'a.pptx', 'a.jpg', 'a.mp4', 'a.zip'].map((name) => (
                <TypeIcon key={name} name={name} className="w-9 h-9" />
              ))}
            </div>
          </Feature>
          <Feature className="lg:col-span-2" title="Trusted contacts" body="Add family, a doctor or a lawyer by wallet address. Remove them whenever you like.">
            <div className="rounded-xl border border-border bg-background p-6">
              <p className="flex items-center gap-4 text-primary-text">
                <span className="w-10 h-10 rounded-lg flexCenter bg-primary/10 text-primary font-medium">D</span>
                Dr. Bello
              </p>
              <p className="mt-5 flex items-center gap-3">
                <span className="flex-1 truncate">0x5aAe…eAed</span>
                <Icon icon={Copy01Icon} className="w-5 h-5 shrink-0" />
              </p>
              <p className="mt-5 text-right text-sm text-destructive">Remove</p>
            </div>
          </Feature>
          <Feature className="lg:col-span-2" title="Emergency files" body="Mark the few files someone would need first, and leave the rest private.">
            <img src={emergencyArt} alt="" className="mx-auto h-48 -mb-6 sm:-mb-8" />
          </Feature>
          <Feature className="lg:col-span-3" title="Spaces" tag="Planned" body="A shared board where a family or team keeps files together. You can try the design in the demo.">
            <img src={spaceArt} alt="" className="mx-auto h-52 -mb-6 sm:-mb-8" />
          </Feature>
        </div>
      </section>

      <section className="bg-card">
        <div className={`${wrap} py-16 sm:py-28 [&_.bg-card]:bg-background`}>
          <h2 className={`${heading} text-center mb-14`}>Choose who can act when you can’t</h2>
          <EmergencySteps />
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-28`}>
        <h2 className={heading}>How your files are protected</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {facts.map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-dashed border-border p-6 sm:p-8">
              <h3 className="text-lg font-medium text-primary-text">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="brand-gradient px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-150 mx-auto rounded-3xl bg-card px-6 py-12 sm:px-12 text-center">
          <h2 className="text-3xl font-semibold text-primary-text">See it for yourself</h2>
          <p className="mt-3">Upload, share and set up emergency access with sample files.</p>
          <img src={theme === 'dark' ? darkConnect : lightConnect} alt="" className="mx-auto my-8 h-40 sm:h-48 max-w-full" />
          <Link to="/demo" className={`${buttonPrimary} w-full`}>
            Try the demo
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};
