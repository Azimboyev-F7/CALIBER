import React from 'react';
import { ActiveScreen, AuthUser } from '../types';
import { TopNavBar } from './TopNavBar';
import { CollegeDiscoveryExplorer } from './CollegeDiscoveryExplorer';
import { HeroScene } from './landing/HeroScene';
import { ReadingScene } from './landing/ReadingScene';
import { UniversityMarquee } from './landing/UniversityMarquee';
import { JourneyStack } from './landing/JourneyStack';
import { PhotoCredits } from './landing/PhotoCredits';

import { EssayShowcase } from './EssayPromo';

interface LandingViewProps {
  onNavigate: (screen: ActiveScreen) => void;
  onOpenUpgrade: () => void;
  currentUser?: AuthUser | null;
  onSignOut?: () => void;
  hasUnsavedChanges?: boolean;
  saveStatus?: 'saved' | 'saving';
  onReanalyze?: () => void;
  isAnalyzing?: boolean;
}

const ArrowIcon = () => (
  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
    arrow_forward
  </span>
);

const PRIVACY_SUMMARY = [
  'How Caliber handles your data',
  'Your profile is saved in this browser. When you sign in, your activities and honors are synced to your account.',
  'AI features send your profile details and messages to our server and to Google Gemini.',
  'We record app usage with an ID for this browser. If you have an account, your profile inputs and results may be used in anonymized form for research.',
  'See the Terms of Service for details.',
].join('\n\n');

export const LandingView: React.FC<LandingViewProps> = ({
  onNavigate,
  onOpenUpgrade,
  currentUser,
  onSignOut,
  hasUnsavedChanges = false,
  saveStatus = 'saved',
  onReanalyze,
  isAnalyzing = false,
}) => {
  return (
    <div className="bg-[var(--c-bg)] text-white flex flex-col min-h-screen relative">
      <TopNavBar
        onNavigate={onNavigate}
        onOpenPricing={onOpenUpgrade}
        currentUser={currentUser}
        onSignOut={onSignOut}
        hasUnsavedChanges={hasUnsavedChanges}
        saveStatus={saveStatus}
        onReanalyze={onReanalyze}
        isAnalyzing={isAnalyzing}
      />

      <main className="flex-grow">
        <HeroScene onNavigate={onNavigate} />
        <ReadingScene />
        <UniversityMarquee />
        <CollegeDiscoveryExplorer onNavigate={onNavigate} />
        <JourneyStack onNavigate={onNavigate} />
        <EssayShowcase onOpen={() => onNavigate('essays')} />

        {/* Comparison */}
        <section id="features" className="py-24 md:py-36 border-t border-[var(--c-line)] scroll-mt-16">
          <div className="max-w-[1320px] mx-auto px-5 md:px-10">
            <div className="max-w-3xl mb-16">
              <h2 className="title-card text-[clamp(2.25rem,5.6vw,5rem)] text-white">
                Why Top Applicants Choose Caliber
              </h2>
              <p className="mt-4 text-[16px] text-slate-300 leading-relaxed max-w-[56ch]">
                Traditional admissions consulting is expensive and subjective. Caliber brings transparent, data-driven intelligence to every step.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-0">
              <div className="md:pr-10 md:border-r border-[var(--c-line)]">
                <h3 className="title-card text-[clamp(1.75rem,3.4vw,3rem)] text-slate-400">Traditional Consulting</h3>
                <p className="text-[13px] text-slate-400 mt-1 mb-6">Outdated &amp; Cost-Prohibitive</p>
                <ul className="space-y-5 text-[17px] text-slate-300">
                  {[
                    <>
                      <strong className="text-slate-200 font-semibold">$5,000 to $15,000+</strong> private counselor retainers.
                    </>,
                    'Weeks waiting for email feedback on essays and activity lists.',
                    'Subjective opinions that do not model multi-dimensional applicant pools.',
                    'Generic resume advice that blends in with thousands of other applicants.',
                  ].map((text, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="material-symbols-outlined text-slate-500 text-[18px] mt-0.5" aria-hidden="true">
                        remove
                      </span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:pl-10">
                <h3 className="title-card text-[clamp(1.75rem,3.4vw,3rem)] text-[var(--c-accent)]">Caliber AI Intelligence</h3>
                <p className="text-[13px] text-slate-400 mt-1 mb-6">Continuous 2026 Admissions Modeling</p>
                <ul className="space-y-5 text-[17px] text-slate-200">
                  {[
                    ['Free to start', ' — instant, accessible admissions intelligence for all students.'],
                    ['24/7 AI Admissions Coach', ' ready with instant essay critique and actionable next steps.'],
                    ['Common App 10-Slot Optimizer', ' that critiques impact verbs and activity tiering.'],
                    ['Holistic Spike Analysis', ' to craft a distinctive personal narrative archetype.'],
                  ].map(([strong, rest]) => (
                    <li key={strong} className="flex gap-3">
                      <span className="material-symbols-outlined text-[var(--c-accent)] text-[18px] mt-0.5" aria-hidden="true">
                        check
                      </span>
                      <span>
                        <strong className="text-white font-semibold">{strong}</strong>
                        {rest}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onNavigate('builder')}
                  className="mt-8 glass-btn-primary font-semibold text-[14px] px-5 py-2.5 rounded-lg cursor-pointer inline-flex items-center gap-2"
                >
                  Run Your Diagnostic Now
                  <ArrowIcon />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Closing call to action: the page ends on the lit colour */}
        <section className="bg-[var(--c-accent)] text-[var(--c-accent-ink)]">
          <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-24 md:py-40">
            <h2 className="title-card text-[clamp(2.5rem,7.5vw,6rem)] max-w-[14ch]">
              Ready to evaluate your admissions odds?
            </h2>
            <p className="mt-8 text-[18px] md:text-[20px] max-w-[56ch] leading-relaxed">
              Take the guess-work out of college admissions. Build your profile, uncover your spike, and optimize your application strategy today.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigate('builder')}
                className="rounded-full bg-[var(--c-accent-ink)] text-[var(--c-accent)] font-semibold text-[16px] px-8 py-4 cursor-pointer inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.97]"
              >
                Launch Free Profile Assessment
                <ArrowIcon />
              </button>
              <button
                onClick={() => onNavigate('colleges')}
                className="rounded-full border-2 border-current font-semibold text-[16px] px-8 py-4 cursor-pointer"
              >
                Browse Universities
              </button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[14px] font-medium">
              <li>100% Free to Begin</li>
              <li>No Credit Card Required</li>
              <li>Instant AI Diagnostic</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--c-line)] py-9">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 flex flex-col md:flex-row justify-between md:items-center gap-5">
          <div className="flex items-center gap-4">
            <span className="wordmark text-[13px]">Caliber</span>
            <span className="text-[13px] text-slate-400">College Admissions Intelligence</span>
          </div>

          <div className="flex flex-wrap gap-6">
            <button
              onClick={() => alert(PRIVACY_SUMMARY)}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer py-2.5 md:py-0"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => window.open('/terms', '_blank', 'noopener')}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer py-2.5 md:py-0"
            >
              Terms of Service
            </button>
            <button
              onClick={() => alert('Contact our admissions advisory team: contact@caliber.ai')}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer py-2.5 md:py-0"
            >
              Contact Advisory Team
            </button>
          </div>

          <div className="text-[13px] text-slate-500">© 2026 Caliber. All rights reserved.</div>
        </div>
        <PhotoCredits />
      </footer>
    </div>
  );
};
