import React from 'react';
import { ActiveScreen, AuthUser } from '../types';
import { TopNavBar } from './TopNavBar';
import { CollegeDiscoveryExplorer } from './CollegeDiscoveryExplorer';
import { UniversityHeroBackground } from './UniversityHeroBackground';
import { CaliperScale } from './CaliperScale';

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

const targetUniversities = ['MIT', 'HARVARD', 'STANFORD', 'YALE', 'PRINCETON', 'OXFORD', 'COLUMBIA'];

const phases: { step: string; title: string; desc: string; action: string; screen: ActiveScreen }[] = [
  {
    step: '1',
    title: 'Define Profile',
    desc: 'Input your GPA, standardized test scores (SAT/ACT/IELTS), target budget, and intended major.',
    action: 'Build Baseline',
    screen: 'builder',
  },
  {
    step: '2',
    title: 'Activities & Honors',
    desc: 'Structure and tier extracurriculars, leadership initiatives, competitions, and research projects.',
    action: 'Score Activities',
    screen: 'activities',
  },
  {
    step: '3',
    title: 'Spike Diagnostic',
    desc: 'Uncover your narrative archetype, Ivy rigor score, vulnerability gaps, and college tier matches.',
    action: 'View Diagnostic',
    screen: 'results',
  },
  {
    step: '4',
    title: 'Admission Coach',
    desc: 'Get instant essay feedback, brainstorm spike initiatives, and refine Common App descriptions.',
    action: 'Chat With Coach',
    screen: 'coach',
  },
];

// Illustrative reading shown in the hero. Labelled as a sample in the UI.
const sampleReading = [
  { label: 'Academics', value: 82 },
  { label: 'Activities', value: 64 },
  { label: 'Honors', value: 41 },
];

const ArrowIcon = () => (
  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
    arrow_forward
  </span>
);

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
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[var(--c-line)]">
          <UniversityHeroBackground />

          <div className="relative max-w-[1160px] mx-auto px-5 md:px-8 pt-14 pb-16 md:pt-24 md:pb-24 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
            <div className="animate-[fadeUp_0.5s_ease-out_both]">
              <p className="text-[13px] text-slate-300 mb-5">AI Admissions Intelligence · Class of 2026 Calibrated</p>

              <h1 className="font-display text-[40px] leading-[1.05] sm:text-[52px] md:text-[64px] font-semibold text-white max-w-[13ch]">
                Get an honest read on your college profile
              </h1>

              <p className="mt-6 text-[17px] md:text-[18px] text-slate-200 max-w-[46ch] leading-relaxed">
                A structured, AI-powered analysis of your academic and extracurricular profile to help you stand out.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  onClick={() => onNavigate('builder')}
                  className="glass-btn-primary font-semibold text-[15px] px-6 py-3 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  Get Started
                  <ArrowIcon />
                </button>
                <a
                  href="#how-it-works"
                  className="text-[15px] font-medium text-slate-200 hover:text-white underline underline-offset-[6px] decoration-[var(--c-line-strong)] hover:decoration-[var(--c-accent)] transition-colors text-center sm:text-left py-2"
                >
                  See How It Works
                </a>
              </div>

              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-300">
                <li>Instant 10-Second Audit</li>
                <li className="sm:before:content-['·'] sm:before:mr-6 before:text-slate-500">Ivy &amp; Top-30 Calibration</li>
                <li className="sm:before:content-['·'] sm:before:mr-6 before:text-slate-500">100% Private &amp; Client-Side</li>
              </ul>
            </div>

            {/* Signature: a reading on caliper scales */}
            <figure className="surface rounded-xl p-6 md:p-7 bg-[var(--c-bg)]/85 max-w-[420px] w-full lg:justify-self-end">
              <figcaption className="flex items-baseline justify-between mb-6">
                <span className="font-display text-[15px] font-semibold text-white">Profile reading</span>
                <span className="text-[13px] text-slate-400">Sample student</span>
              </figcaption>
              <div className="space-y-6">
                {sampleReading.map((row) => (
                  <CaliperScale key={row.label} label={row.label} value={row.value} />
                ))}
              </div>
              <p className="mt-6 pt-4 border-t border-[var(--c-line)] text-[13px] text-slate-300 leading-relaxed">
                Strongest area: academics. Biggest gap: honors and recognition.
              </p>
            </figure>
          </div>
        </section>

        <CollegeDiscoveryExplorer onNavigate={onNavigate} />

        {/* University strip */}
        <section className="border-y border-[var(--c-line)]">
          <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-9 flex flex-col md:flex-row md:items-center gap-5 md:gap-10">
            <p className="text-[13px] text-slate-400 md:max-w-[16rem] shrink-0">
              Calibrated for applicant pools at leading universities
            </p>
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {targetUniversities.map((name) => (
                <li key={name} className="wordmark text-[13px] tracking-[0.24em] text-slate-300">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-20 md:py-28 scroll-mt-14">
          <div className="max-w-[1160px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-14">
              <h2 className="font-display text-[32px] md:text-[44px] leading-[1.1] font-semibold text-white">
                The Journey to Your Dream College
              </h2>
              <p className="mt-4 text-[16px] text-slate-300 leading-relaxed max-w-[52ch]">
                A calibrated, four-phase path designed to highlight your spike and optimize admissions odds at top-tier universities.
              </p>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[var(--c-line-strong)]">
              {phases.map((item) => (
                <li
                  key={item.step}
                  className="border-b lg:border-b-0 md:[&:nth-child(odd)]:border-r lg:border-r border-[var(--c-line)] lg:last:border-r-0"
                >
                  <button
                    onClick={() => onNavigate(item.screen)}
                    className="group w-full h-full text-left px-0 md:px-6 lg:first:pl-0 py-7 flex flex-col cursor-pointer"
                  >
                    <span className="font-display text-[14px] text-[var(--c-accent)] tabular-nums mb-5">{item.step}</span>
                    <h3 className="font-display text-[19px] font-semibold text-white mb-2">{item.title}</h3>
                    <p className="text-[14px] text-slate-300 leading-relaxed mb-6 flex-grow">{item.desc}</p>
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white group-hover:gap-2.5 transition-all">
                      {item.action}
                      <ArrowIcon />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Comparison */}
        <section id="features" className="py-20 md:py-24 border-t border-[var(--c-line)] scroll-mt-14">
          <div className="max-w-[1160px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-[30px] md:text-[40px] leading-[1.1] font-semibold text-white">
                Why Top Applicants Choose Caliber
              </h2>
              <p className="mt-4 text-[16px] text-slate-300 leading-relaxed max-w-[56ch]">
                Traditional admissions consulting is expensive and subjective. Caliber brings transparent, data-driven intelligence to every step.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-0">
              <div className="md:pr-10 md:border-r border-[var(--c-line)]">
                <h3 className="font-display text-[18px] font-semibold text-slate-200">Traditional Consulting</h3>
                <p className="text-[13px] text-slate-400 mt-1 mb-6">Outdated &amp; Cost-Prohibitive</p>
                <ul className="space-y-4 text-[15px] text-slate-300">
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
                <h3 className="font-display text-[18px] font-semibold text-white">Caliber AI Intelligence</h3>
                <p className="text-[13px] text-slate-400 mt-1 mb-6">Continuous 2026 Admissions Modeling</p>
                <ul className="space-y-4 text-[15px] text-slate-200">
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

        {/* Closing call to action */}
        <section className="border-t border-[var(--c-line)] bg-[var(--c-surface)]">
          <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-16 md:py-20 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h2 className="font-display text-[30px] md:text-[40px] leading-[1.1] font-semibold text-white max-w-[20ch]">
                Ready to evaluate your admissions odds?
              </h2>
              <p className="mt-4 text-[16px] text-slate-300 max-w-[56ch] leading-relaxed">
                Take the guess-work out of college admissions. Build your profile, uncover your spike, and optimize your application strategy today.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-400">
                <li>100% Free to Begin</li>
                <li>No Credit Card Required</li>
                <li>Instant AI Diagnostic</li>
              </ul>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigate('builder')}
                className="glass-btn-primary font-semibold text-[15px] px-6 py-3 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
              >
                Launch Free Profile Assessment
                <ArrowIcon />
              </button>
              <button
                onClick={() => onNavigate('colleges')}
                className="glass-btn-secondary font-medium text-[15px] px-6 py-3 rounded-lg cursor-pointer"
              >
                Browse Universities
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--c-line)] py-9">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 flex flex-col md:flex-row justify-between md:items-center gap-5">
          <div className="flex items-center gap-4">
            <span className="wordmark text-[13px]">Caliber</span>
            <span className="text-[13px] text-slate-400">College Admissions Intelligence</span>
          </div>

          <div className="flex flex-wrap gap-6">
            <button
              onClick={() => alert('Caliber respects student privacy. All inputs are stored locally in session or encrypted.')}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => window.open('/terms', '_blank', 'noopener')}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => alert('Contact our admissions advisory team: contact@caliber.ai')}
              className="text-[13px] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Contact Advisory Team
            </button>
          </div>

          <div className="text-[13px] text-slate-500">© 2026 Caliber. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};
