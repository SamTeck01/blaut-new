import { Add01Icon, Delete02Icon, Upload01Icon, UserAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import cover from '../../assets/img/project-cover.svg';
import projectArt from '../../assets/img/project.svg';
import spaceArt from '../../assets/img/space.webp';
import { EmergencyBanner } from '../public/EmergencySteps';
import { TypeIcon } from '../ui/vault';
import { ACCOUNT, type Space } from './data';

const uploads = (space: Space) => space.columns.reduce((sum, column) => sum + column.files.length, 0);
const tint = 'inline-flex items-center justify-center gap-2 min-h-10 px-4 rounded-md bg-primary/10 text-primary font-medium hover:bg-primary/20 cursor-pointer';

const Members = () => (
  <span className="flex items-center">
    <img src={ACCOUNT.avatar} alt="" className="w-6 h-6 rounded-full" />
    {['A', 'B'].map((letter, i) => (
      <span key={letter} className={`w-6 h-6 -ml-2 rounded-full flexCenter text-[11px] text-white ${i ? 'bg-[#e0a800]' : 'bg-[#7c5cc4]'}`}>
        {letter}
      </span>
    ))}
  </span>
);

export const SpaceList: React.FC<{ spaces: Space[]; onOpen: (id: string) => void; onNew: () => void }> = ({ spaces, onOpen, onNew }) => (
  <>
    <EmergencyBanner
      title="Collaborate Securely, Work Seamlessly"
      body="Blault Spaces let you and your team share, organize, and manage files together — all encrypted, verified, and stored on-chain for total control and transparency."
      art={spaceArt}
    />
    <section>
      <div className="flex justify-end mb-6">
        <button onClick={onNew} className={tint}>
          <Icon icon={Add01Icon} className="w-6 h-6" />
          New Space
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 2xl:gap-8">
        {spaces.map((space) => (
          <button
            key={space.id}
            onClick={() => onOpen(space.id)}
            className="rounded-lg bg-background lg:bg-card p-6 text-left cursor-pointer hover:bg-primary/10 transition-colors"
          >
            <span className="block text-xl text-primary-text truncate">{space.name}</span>
            <span className="block mt-3 text-sm min-h-10">{space.body}</span>
            <span className="mt-6 pt-6 border-t border-border flex items-center justify-between text-sm">
              <Members />
              <span className="flex items-center gap-2.5">
                <Icon icon={Upload01Icon} className="w-4 h-4" />
                {uploads(space)} uploads
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  </>
);

export const SpaceBoard: React.FC<{
  space: Space;
  onBack: () => void;
  onShare: () => void;
  onDelete: () => void;
  onNewColumn: () => void;
  onUpload: (column: string) => void;
  onOpenFile: (name: string) => void;
}> = ({ space, onBack, onShare, onDelete, onNewColumn, onUpload, onOpenFile }) => (
  <>
    <section className="bg-background lg:bg-card rounded-xl overflow-hidden flex items-center gap-6 px-6 lg:px-7.5 py-7">
      <img src={cover} alt="" className="hidden sm:block w-37.5 h-37.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <h2 className="text-2xl text-primary-text break-words">{space.name}</h2>
        <p className="text-sm">{space.body}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Members />
          <span>3 Members</span>
          <span className="flex items-center gap-2.5">
            <Icon icon={Upload01Icon} className="w-5 h-5" />
            {uploads(space)} files
          </span>
        </p>
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={onShare}
            className="min-h-10 px-4 rounded-[5px] bg-primary text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Icon icon={UserAdd01Icon} className="w-5 h-5" />
            Share
          </button>
          <button aria-label="Delete space" onClick={onDelete} className="w-10 h-10 flexCenter text-destructive cursor-pointer">
            <Icon icon={Delete02Icon} className="w-5 h-5" />
          </button>
        </div>
      </div>
      <img src={projectArt} alt="" className="hidden xl:block h-50 -mb-14 mr-10 shrink-0" />
    </section>
    <section>
      <div className="flex justify-between mb-6">
        <button onClick={onBack} className="min-h-11 text-primary hover:underline cursor-pointer">
          Back to Spaces
        </button>
        <button onClick={onNewColumn} className={tint}>
          <Icon icon={Add01Icon} className="w-5 h-5" />
          New Column
        </button>
      </div>
      <div className="flex gap-4 lg:gap-6 overflow-x-auto pb-4 items-stretch">
        {space.columns.map((column) => (
          <div key={column.name} className="w-72 shrink-0 min-h-96 rounded-lg bg-background lg:bg-card p-4 space-y-4">
            <h3 className="flex items-center gap-2 text-primary-text">
              <span className="truncate">{column.name}</span>
              {column.files.length > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full flexCenter bg-primary/20 text-xs text-primary">{column.files.length}</span>
              )}
            </h3>
            {column.files.map((name, i) => (
              <button
                key={name + i}
                onClick={() => onOpenFile(name)}
                className="block w-full rounded-lg bg-card lg:bg-background p-4 text-left text-sm text-primary-text cursor-pointer hover:bg-primary/10"
              >
                <TypeIcon name={name} />
                <span className="block mt-3 truncate">{name}</span>
                <span className="mt-4 pt-4 border-t border-border flex items-center gap-2 text-xs text-foreground">
                  <img src={ACCOUNT.avatar} alt="" className="w-4 h-4 rounded-full" />
                  {ACCOUNT.name}
                </span>
              </button>
            ))}
            <button onClick={() => onUpload(column.name)} aria-label={`Upload to ${column.name}`} className={`${tint} w-full`}>
              <Icon icon={Upload01Icon} className="w-5 h-5" />
              Upload
            </button>
          </div>
        ))}
      </div>
    </section>
  </>
);
