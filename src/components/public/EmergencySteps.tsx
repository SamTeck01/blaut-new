import { Fragment } from 'react';
import { Alert01Icon, TaskDone01Icon, UserShield01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import downCurve from '../../assets/img/downCurve.svg';
import upCurve from '../../assets/img/upCurve.svg';

const steps = [
  { icon: UserShield01Icon, title: 'Setup', body: 'Add people you trust and mark the files they may need.' },
  { icon: Alert01Icon, title: 'Emergency', body: 'Your trusted contacts see the marked files in their own account.' },
  { icon: TaskDone01Icon, title: 'Audit', body: 'Changes to who has access are recorded on the blockchain.' },
];

export const EmergencySteps: React.FC = () => (
  <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-0">
    {steps.map((step, i) => (
      <Fragment key={step.title}>
        {i > 0 && <img src={i === 1 ? upCurve : downCurve} alt="" className="hidden md:block flex-1 min-w-0 mt-8 md:-mx-12" />}
        <div className="w-full max-w-64 shrink-0 md:shrink text-center">
          <span
            className={`mx-auto w-24 h-24 lg:w-28 lg:h-28 rounded-full flexCenter text-primary ${
              i === 1 ? 'border border-dashed border-primary' : 'bg-card'
            }`}
          >
            <Icon icon={step.icon} className="w-11 h-11" />
          </span>
          <h3 className="mt-4 text-xl font-medium text-primary-text">{step.title}</h3>
          <p className="mt-2 text-sm">{step.body}</p>
        </div>
      </Fragment>
    ))}
  </div>
);

export const EmergencyBanner: React.FC<{ title: string; body: string; art: string; children?: React.ReactNode }> = ({
  title,
  body,
  art,
  children,
}) => (
  <section className="bg-card rounded-xl flex items-end justify-between gap-6 overflow-hidden max-lg:bg-background">
    <div className="p-6 sm:py-11 sm:px-14 self-center">
      <h2 className="text-xl sm:text-2xl font-medium text-primary-text">{title}</h2>
      <p className="mt-3 text-sm leading-[1.3] max-w-[31rem]">{body}</p>
      {children}
    </div>
    <img src={art} alt="" className="hidden md:block h-52 shrink-0 xl:mr-18" />
  </section>
);
