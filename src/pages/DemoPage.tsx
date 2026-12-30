import { useEffect, useRef, useState } from 'react';
import { Add01Icon, Delete02Icon, File01Icon, Share08Icon, Upload01Icon, User02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { PublicLayout, buttonPrimary, buttonSecondary } from '../components/public/PublicLayout';
import { DemoFile, demoContacts, demoFiles, demoSharedFiles, formatSize } from '../components/public/demoData';

/** Sample data held in memory only. Nothing here touches storage, a wallet or the blockchain. */

type Tab = 'vault' | 'shared' | 'emergency';
type DialogState = { kind: 'share'; file: DemoFile } | { kind: 'contact' } | null;

const tabs: { id: Tab; label: string }[] = [
  { id: 'vault', label: 'My vault' },
  { id: 'shared', label: 'Shared with me' },
  { id: 'emergency', label: 'Emergency access' },
];

const rowButton =
  'inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-lg border border-border text-sm text-primary-text hover:bg-accent transition-colors cursor-pointer';

const NameDialog: React.FC<{
  title: string;
  hint: string;
  action: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
}> = ({ title, hint, action, onSubmit, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="demo-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card text-foreground p-5 sm:p-6 backdrop:bg-black/50"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSubmit(name.trim());
        }}
      >
        <h2 id="demo-dialog-title" className="text-lg font-semibold text-primary-text break-words">
          {title}
        </h2>
        <label htmlFor="demo-name" className="block mt-4 text-sm font-medium text-primary-text">
          Name
        </label>
        <input
          id="demo-name"
          autoFocus
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full min-h-11 px-3 rounded-lg border border-border bg-background text-base text-primary-text"
        />
        <p className="mt-2 text-sm text-muted-foreground">{hint}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={!name.trim()} className={buttonPrimary}>
            {action}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export const DemoPage: React.FC = () => {
  const [tab, setTab] = useState<Tab>('vault');
  const [files, setFiles] = useState(demoFiles);
  const [contacts, setContacts] = useState(demoContacts);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [notice, setNotice] = useState('');

  const updateFile = (id: string, change: Partial<DemoFile>) =>
    setFiles((current) => current.map((f) => (f.id === id ? { ...f, ...change } : f)));

  const addFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFiles((current) => [
      { id: crypto.randomUUID(), name: file.name, size: file.size, added: 'just now', emergency: false, sharedWith: [] },
      ...current,
    ]);
    setNotice(`Added ${file.name} to the demo list. The file stayed on your device.`);
  };

  const submitDialog = (name: string) => {
    if (dialog?.kind === 'share') {
      if (!dialog.file.sharedWith.includes(name)) {
        updateFile(dialog.file.id, { sharedWith: [...dialog.file.sharedWith, name] });
      }
      setNotice(`${dialog.file.name} is now shared with ${name} in this demo.`);
    } else {
      setContacts((current) => (current.includes(name) ? current : [...current, name]));
      setNotice(`${name} is now a trusted contact in this demo.`);
    }
    setDialog(null);
  };

  return (
    <PublicLayout>
      <div className="border-b border-border bg-accent">
        <p className="max-w-6xl mx-auto px-4 sm:px-6 py-3 text-sm text-accent-foreground">
          <strong className="font-semibold">Demo.</strong> The files and people here are made up. Nothing is uploaded, and
          changes disappear when you reload.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-primary-text">Demo vault</h1>

        <div className="mt-6 flex gap-5 sm:gap-8 border-b border-border overflow-x-auto" aria-label="Demo sections" role="group">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              aria-pressed={tab === id}
              onClick={() => {
                setTab(id);
                setNotice('');
              }}
              className={`min-h-11 whitespace-nowrap text-sm border-b-2 -mb-px cursor-pointer transition-colors ${
                tab === id ? 'border-primary text-primary font-medium' : 'border-transparent hover:text-primary-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p role="status" className={notice ? 'mt-4 text-sm text-primary-text break-words' : 'sr-only'}>
          {notice}
        </p>

        {tab === 'vault' && (
          <section className="mt-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-medium text-primary-text">
                {files.length} {files.length === 1 ? 'file' : 'files'}
              </h2>
              <label className={`${buttonPrimary} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary`}>
                <Icon icon={Upload01Icon} className="w-4 h-4" />
                Add a file
                <input type="file" className="sr-only" onChange={addFile} />
              </label>
            </div>
            {files.length === 0 ? (
              <p className="rounded-xl border border-border bg-card p-8 text-center text-sm">
                No files left. Add one, or reload the page to bring the samples back.
              </p>
            ) : (
              <ul className="rounded-xl border border-border bg-card divide-y divide-border">
                {files.map((file) => (
                  <li key={file.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <Icon icon={File01Icon} className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="font-medium text-primary-text break-words">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatSize(file.size)}, added {file.added}
                        </p>
                        {file.sharedWith.length > 0 && (
                          <p className="text-sm text-muted-foreground break-words">Shared with {file.sharedWith.join(', ')}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 min-h-11 pr-2 text-sm text-primary-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={file.emergency}
                          onChange={(e) => updateFile(file.id, { emergency: e.target.checked })}
                          className="w-4 h-4 accent-primary"
                        />
                        Emergency file
                      </label>
                      <button className={rowButton} aria-label={`Share ${file.name}`} onClick={() => setDialog({ kind: 'share', file })}>
                        <Icon icon={Share08Icon} className="w-4 h-4" />
                        Share
                      </button>
                      <button
                        className={rowButton}
                        aria-label={`Delete ${file.name}`}
                        onClick={() => {
                          setFiles((current) => current.filter((f) => f.id !== file.id));
                          setNotice(`Removed ${file.name} from the demo.`);
                        }}
                      >
                        <Icon icon={Delete02Icon} className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === 'shared' && (
          <section className="mt-6">
            <h2 className="font-medium text-primary-text mb-4">Files other people shared with you</h2>
            <ul className="rounded-xl border border-border bg-card divide-y divide-border">
              {demoSharedFiles.map((file) => (
                <li key={file.id} className="p-4 flex items-start gap-3">
                  <Icon icon={File01Icon} className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium text-primary-text">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatSize(file.size)}, from {file.from}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'emergency' && (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <section>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-medium text-primary-text">Trusted contacts</h2>
                <button className={buttonPrimary} onClick={() => setDialog({ kind: 'contact' })}>
                  <Icon icon={Add01Icon} className="w-4 h-4" />
                  Add contact
                </button>
              </div>
              {contacts.length === 0 ? (
                <p className="rounded-xl border border-border bg-card p-6 text-sm">
                  No trusted contacts, so nobody can reach your emergency files.
                </p>
              ) : (
                <ul className="rounded-xl border border-border bg-card divide-y divide-border">
                  {contacts.map((contact) => (
                    <li key={contact} className="p-4 flex items-center gap-3">
                      <Icon icon={User02Icon} className="w-5 h-5 shrink-0 text-primary" />
                      <span className="flex-1 min-w-0 break-words text-primary-text">{contact}</span>
                      <button
                        className={rowButton}
                        aria-label={`Remove ${contact}`}
                        onClick={() => setContacts((current) => current.filter((c) => c !== contact))}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2 className="font-medium text-primary-text mb-4 lg:min-h-11 flex items-center">What they can see</h2>
              {files.some((f) => f.emergency) ? (
                <ul className="rounded-xl border border-border bg-card divide-y divide-border">
                  {files
                    .filter((f) => f.emergency)
                    .map((file) => (
                      <li key={file.id} className="p-4 flex items-center gap-3">
                        <Icon icon={File01Icon} className="w-5 h-5 shrink-0 text-primary" />
                        <span className="flex-1 min-w-0 break-words text-primary-text">{file.name}</span>
                        <button
                          className={rowButton}
                          aria-label={`Unmark ${file.name}`}
                          onClick={() => updateFile(file.id, { emergency: false })}
                        >
                          Unmark
                        </button>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="rounded-xl border border-border bg-card p-6 text-sm">
                  No files are marked. Tick “Emergency file” next to a file in My vault.
                </p>
              )}
            </section>
          </div>
        )}
      </div>

      {dialog && (
        <NameDialog
          title={dialog.kind === 'share' ? `Share ${dialog.file.name}` : 'Add a trusted contact'}
          hint={
            dialog.kind === 'share'
              ? 'In the real app you enter the person’s wallet address. Any name works here.'
              : 'In the real app you also enter their wallet address. Any name works here.'
          }
          action={dialog.kind === 'share' ? 'Share' : 'Add contact'}
          onSubmit={submitDialog}
          onClose={() => setDialog(null)}
        />
      )}
    </PublicLayout>
  );
};
