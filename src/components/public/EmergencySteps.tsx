const steps = [
  {
    title: 'Choose people you trust',
    body: 'Add a family member, doctor or lawyer by their wallet address and give them a name you recognise.',
  },
  {
    title: 'Mark the files they may need',
    body: 'Only files you mark for emergencies are included. Everything else in your vault is left out.',
  },
  {
    title: 'They see those files in their own account',
    body: 'Marked files are listed under Emergency Access for your trusted contacts. You can remove a contact or a file at any time.',
  },
];

export const EmergencySteps: React.FC = () => (
  <ol className="grid gap-6 md:grid-cols-3">
    {steps.map((step, i) => (
      <li key={step.title} className="border-t-2 border-primary pt-4">
        <p className="text-sm text-muted-foreground">Step {i + 1}</p>
        <h3 className="mt-1 font-medium text-primary-text">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed">{step.body}</p>
      </li>
    ))}
  </ol>
);
