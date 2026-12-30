import React from 'react';
import { Link } from 'react-router-dom';
import art from '../assets/img/EmergencyAccessIllustration.svg';
import { Header } from '../components/Header';
import { EmergencyBanner, EmergencySteps } from '../components/public/EmergencySteps';

export const EmergencyAccessLearnPage: React.FC = () => (
  <>
    <Header title="How It Works" />
    <main className="px-4 py-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-25">
      <Link to="/emergency" className="inline-flex items-center min-h-11 mb-2 text-primary hover:underline">
        Back to Emergency Access
      </Link>
      <EmergencyBanner
        title="Choose who can act when you can’t."
        body="Add people you trust, like a family member, doctor or legal contact. They only get the files you mark for emergencies."
        art={art}
      />
      <h2 className="text-xl mt-12 mb-10">How It Works</h2>
      <EmergencySteps />
    </main>
  </>
);
