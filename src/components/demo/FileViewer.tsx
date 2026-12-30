import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, Download01Icon, PauseIcon, PlayIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import { useEffect, useRef, useState } from 'react';
import { TypeIcon } from '../ui/vault';
import type { Sample } from './samples';

const paper = 'mx-auto w-full max-w-180 bg-white text-[#333] shadow-lg rounded-sm';

const Slides: React.FC<{ slides: Extract<Sample, { kind: 'slides' }>['slides'] }> = ({ slides }) => {
  const [at, setAt] = useState(0);
  const { title, points } = slides[at];
  const step = (label: string, icon: IconSvgElement, to: number) => (
    <button
      aria-label={label}
      disabled={!slides[to]}
      onClick={() => setAt(to)}
      className="w-11 h-11 flexCenter rounded-full bg-background text-primary-text disabled:opacity-40 cursor-pointer disabled:cursor-default"
    >
      <Icon icon={icon} className="w-5 h-5" />
    </button>
  );
  return (
    <div className="mx-auto w-full max-w-220">
      <div className="aspect-video bg-white text-[#1e1e1e] shadow-lg rounded-sm p-[6%] flex flex-col justify-center border-l-8 border-[#0094ff]">
        <h3 className="text-xl sm:text-4xl font-semibold">{title}</h3>
        <ul className="mt-3 sm:mt-8 space-y-1 sm:space-y-3 text-sm sm:text-xl text-[#4f4f4f]">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <div className="mt-5 flex items-center justify-center gap-5 text-sm">
        {step('Previous slide', ArrowLeft01Icon, at - 1)}
        {at + 1} of {slides.length}
        {step('Next slide', ArrowRight01Icon, at + 1)}
      </div>
    </div>
  );
};

const SCENE = 40;
const Player: React.FC<{ scenes: Extract<Sample, { kind: 'video' }>['scenes'] }> = ({ scenes }) => {
  const length = scenes.length * SCENE;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((t) => (t + 1 >= length ? 0 : t + 1)), 100);
    return () => clearInterval(timer);
  }, [playing, length]);
  const { title, items, src } = scenes[Math.floor(time / SCENE)];
  const clock = (t: number) => `0:${String(Math.floor(t / 10)).padStart(2, '0')}`;
  return (
    <div className="mx-auto w-full max-w-220 rounded-lg overflow-hidden bg-black text-white shadow-lg">
      <div className="aspect-video flex flex-col relative justify-end p-[5%] overflow-hidden">
        <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ transform: `scale(${1.02 + ((time % SCENE) / SCENE) * 0.12})`, transition: 'transform 100ms linear' }} />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/75 to-transparent" />
        <p className="relative text-xl sm:text-3xl font-medium">{title}</p>
        <p className="relative text-sm sm:text-lg text-white/90">{items}</p>
      </div>
      <div className="flex items-center gap-3 px-4 py-2 text-xs">
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="w-10 h-10 flexCenter cursor-pointer">
          <Icon icon={playing ? PauseIcon : PlayIcon} className="w-5 h-5" />
        </button>
        <input
          type="range"
          aria-label="Position"
          min={0}
          max={length - 1}
          value={time}
          onChange={(event) => setTime(Number(event.target.value))}
          className="flex-1 min-w-0 accent-primary"
        />
        {clock(time)} / {clock(length)}
      </div>
    </div>
  );
};

const SamplePage: React.FC<{ name: string; sample: Sample }> = ({ name, sample }) => {
  switch (sample.kind) {
    case 'doc':
      return (
        <article className={`${paper} px-6 py-10 sm:px-14 sm:py-14 text-sm leading-relaxed`}>
          <h3 className="text-2xl font-semibold text-[#1e1e1e]">{sample.title}</h3>
          <p className="mt-1 pb-5 border-b border-black/10 text-[#666]">{sample.sub}</p>
          {sample.body.map((block, i) =>
            typeof block === 'string' ? (
              <p key={i} className="mt-5">
                {block}
              </p>
            ) : (
              <dl key={i} className="mt-5">
                {block.map(([label, value]) => (
                  <div key={label} className="py-2 grid sm:grid-cols-[12rem_1fr] border-b border-black/5">
                    <dt className="text-[#666]">{label}</dt>
                    <dd className="font-medium text-[#1e1e1e]">{value}</dd>
                  </div>
                ))}
              </dl>
            )
          )}
        </article>
      );
    case 'sheet':
      return (
        <div className={`${paper} max-w-220 overflow-x-auto`}>
          <table className="w-full text-[11px] sm:text-sm border-collapse">
            <tbody>
              {sample.rows.map((row, r) => (
                <tr key={r} className={r === 0 || r === sample.rows.length - 1 ? 'font-semibold bg-[#e8f3ec]' : ''}>
                  {row.map((cell, c) => (
                    <td key={c} className={`border border-black/10 px-1.5 sm:px-3 py-2 sm:whitespace-nowrap ${c ? 'text-right' : ''} ${cell.startsWith('-') ? 'text-[#c02637]' : ''}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'slides':
      return <Slides slides={sample.slides} />;
    case 'video':
      return <Player scenes={sample.scenes} />;
    case 'image':
      return <img src={sample.src} alt={name} className="mx-auto max-w-full max-h-[75dvh] rounded-sm shadow-lg" />;
    case 'archive':
      return (
        <ul className="mx-auto w-full max-w-140 rounded-xl bg-background text-primary-text text-sm">
          {sample.files.map(([file, size]) => (
            <li key={file} className="flex items-center gap-3 px-5 min-h-13 border-b border-border last:border-0">
              <TypeIcon name={file} />
              <span className="flex-1 min-w-0 truncate">{file}</span>
              <span className="text-foreground">{size}</span>
            </li>
          ))}
        </ul>
      );
  }
};

const Message: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="py-24 text-center">{children}</p>;

/** Shows a file the visitor picked. It is read straight from their device. */
const OwnFile: React.FC<{ file: File }> = ({ file }) => {
  const [url, setUrl] = useState('');
  const [text, setText] = useState<string | null>(null);
  const isText = /^text\/|json|xml$/.test(file.type) && file.type !== 'image/svg+xml';
  useEffect(() => {
    const made = URL.createObjectURL(file);
    setUrl(made);
    if (isText) file.slice(0, 200_000).text().then(setText, () => setText(''));
    return () => URL.revokeObjectURL(made);
  }, [file, isText]);
  if (!url) return null;
  if (file.type.startsWith('image/')) return <img src={url} alt={file.name} className="mx-auto max-w-full max-h-[75dvh] rounded-sm shadow-lg" />;
  if (file.type.startsWith('video/')) return <video src={url} controls className="mx-auto max-w-full max-h-[75dvh] rounded-lg" />;
  if (file.type.startsWith('audio/')) return <audio src={url} controls className="mx-auto mt-24" />;
  if (file.type === 'application/pdf') return <iframe src={url} title={file.name} className="block mx-auto w-full max-w-240 h-[78dvh] bg-white rounded-sm" />;
  if (isText) return <pre className={`${paper} p-6 text-sm whitespace-pre-wrap break-words`}>{text}</pre>;
  return <Message>This type of file can’t be shown here. You can still download it.</Message>;
};

export interface OpenFile {
  name: string;
  details: string;
  sample?: Sample;
  file?: File;
}

export const FileViewer: React.FC<{ open: OpenFile; onDownload: () => void; onClose: () => void }> = ({ open, onDownload, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const { name, details, sample, file } = open;
  const canDownload = file || (sample && sample.kind !== 'archive' && sample.kind !== 'video');
  return (
    <dialog ref={ref} onClose={onClose} aria-label={name} className="m-0 w-full h-dvh max-w-none max-h-none bg-card text-foreground open:flex flex-col">
      <header className="shrink-0 flex items-center gap-3 px-4 sm:px-6 py-3 bg-background border-b border-border">
        <TypeIcon name={name} className="w-7 h-7" />
        <div className="flex-1 min-w-0">
          <h2 className="font-medium text-primary-text truncate">{name}</h2>
          <p className="text-xs truncate">{details}</p>
        </div>
        {canDownload && (
          <button onClick={onDownload} aria-label="Download" className="min-h-10 px-3 sm:px-4 flex items-center gap-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 cursor-pointer">
            <Icon icon={Download01Icon} className="w-5 h-5" />
            <span className="max-sm:hidden">Download</span>
          </button>
        )}
        <button autoFocus aria-label="Close" onClick={onClose} className="w-10 h-10 flexCenter rounded-lg hover:bg-primary/10 text-primary-text cursor-pointer">
          <Icon icon={Cancel01Icon} className="w-6 h-6" />
        </button>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6 sm:py-10">
        {file ? <OwnFile file={file} /> : sample ? <SamplePage name={name} sample={sample} /> : <Message>Your own files are only kept until you refresh the page. Upload it again to see it.</Message>}
      </div>
    </dialog>
  );
};
