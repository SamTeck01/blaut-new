import React from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { Header } from '../components/Header';
import { EmergencySteps } from '../components/public/EmergencySteps';

export const EmergencyAccessLearnPage: React.FC = () => (
  <>
    <Header title="How emergency access works" />
    <main className="px-4 py-6 sm:px-6 lg:px-10">
      <Link to="/emergency" className="inline-flex items-center gap-2 min-h-11 text-sm hover:text-primary-text">
        <Icon icon={ArrowLeft01Icon} className="w-4 h-4" />
        Back to Emergency Access
      </Link>
      <p className="mt-4 mb-10 max-w-2xl leading-relaxed">
        Add trusted contacts such as family, doctors or legal advisers. They only get the files you mark for emergencies.
      </p>
      <EmergencySteps />
    </main>
  </>
);
