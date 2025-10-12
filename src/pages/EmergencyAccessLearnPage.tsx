import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { 
  UserMultiple02Icon, 
  Alert01Icon, 
  FileSecurityIcon,
  ArrowLeft01Icon
} from '@hugeicons/core-free-icons';
import { Header } from '../components/Header';
import UpCurve from '../assets/img/upCurve.svg';
import DownCurve from '../assets/img/downCurve.svg';
import LearnBannerIllustration from '../assets/img/EmergencyAccessIllustration.svg';

export const EmergencyAccessLearnPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Header title="How Emergency Access Works" showSearch={false} />
      
      <main className="flex-1 overflow-y-auto p-8 md:px-14 bg-background">
        {/* Back Button */}
        <div className="max-w-7xl mx-auto mb-6">
          <button
            onClick={() => navigate('/emergency')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Icon icon={ArrowLeft01Icon} className="w-4 h-4" />
            <span className="text-sm">Back to Emergency Access</span>
          </button>
        </div>

        {/* Hero Banner */}
        <div className="mx-auto mb-12">
          <div className="relative  rounded-2xl overflow-hidden bg-card border border-border">
            <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] gap-8 items-center relative">
              {/* Left: Illustration */}
              <div className="flex justify-center lg:justify-start">
                <img 
                  src={LearnBannerIllustration} 
                  alt="Emergency Access Illustration" 
                  className="w-full max-w-[389px] h-auto ml-4"
                />
              </div>

              {/* Right: Text Content */}
             <div className="text-center md:text-left">
                <h1 className="text-[24px] font-semibold text-primary-text mb-2">
                Add trusted people for emergencies.
                </h1>
                <p className="text-foreground text-[14px] mb-6 max-w-[500px]">
                  Add trusted contacts like family, doctors, or legal advisors. They’ll only access files you mark for emergencies
                  </p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="mx-auto">
          <h2 className="text-[18px] font-medium mb-16 text-foreground">
            How It Works
          </h2>

          {/* Steps Container - Horizontal Layout */}
          <div className="relative flex items-start justify-center gap-0">
            {/* Step 1: Setup */}
            <div className="flex flex-col items-center text-center flex-1 max-w-[250px]">
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-2 border-primary bg-transparent flex items-center justify-center">
                  <Icon icon={UserMultiple02Icon} className="w-12 h-12 text-primary" />
                </div>
              </div>
              <h3 className="text-[18px] font-medium mb-4 text-foreground">
                Setup
              </h3>
              <p className="text-[14px] text-muted-foreground leading-relaxed">
                Add trusted people as emergency responders and mark important files as emergency accessible
              </p>
            </div>

          {/* Curve 1 - Up */}
          <div className="flex items-center justify-center pt-2 -mx-4">
            <img src={UpCurve} alt="" className="w-[194px] h-auto" />
          </div>

            {/* Step 2: Emergency */}
            <div className="flex flex-col items-center text-center flex-1 max-w-[250px]">
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-2 border-primary bg-transparent flex items-center justify-center">
                  <Icon icon={Alert01Icon} className="w-12 h-12 text-primary" />
                </div>
              </div>
              <h3 className="text-[18px] font-medium mb-4 text-foreground">
                Emergency
              </h3>
              <p className="text-[14px] text-muted-foreground leading-relaxed">
                During emergencies, authorized responders can access your emergency files without your password
              </p>
            </div>

            {/* Curve 2 - Down */}
            <div className="flex items-center justify-center pt-12 -mx-4">
              <img src={DownCurve} alt="" className="w-[194px] h-auto" />
            </div>

            {/* Step 3: Audit */}
            <div className="flex flex-col items-center text-center flex-1 max-w-[250px]">
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-2 border-primary bg-transparent flex items-center justify-center">
                  <Icon icon={FileSecurityIcon} className="w-12 h-12 text-primary" />
                </div>
              </div>
              <h3 className="text-[18px] font-medium mb-4 text-foreground">
                Audit
              </h3>
              <p className="text-[14px] text-muted-foreground leading-relaxed">
                All emergency access is logged on the blockchain for security and compliance
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="flex justify-center mt-16">
            <button
              onClick={() => navigate('/emergency')}
              className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Get Started
            </button>
          </div>
        </div>
      </main>
    </>
  );
};
