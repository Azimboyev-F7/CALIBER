import React from 'react';
import { ActiveScreen } from '../../types';
import studyingImg from '../../assets/scenes/studying.jpg';
import roboticsImg from '../../assets/scenes/robotics.jpg';
import debateImg from '../../assets/scenes/debate.jpg';
import letterImg from '../../assets/scenes/letter.jpg';

const phases: { title: string; desc: string; action: string; screen: ActiveScreen; tone: string; image: string }[] = [
  {
    title: 'Define Profile',
    desc: 'Input your GPA, standardized test scores (SAT/ACT/IELTS), target budget, and intended major.',
    action: 'Build Baseline',
    screen: 'builder',
    image: studyingImg,
    tone: 'bg-[var(--c-surface)] text-[var(--c-ink)]',
  },
  {
    title: 'Activities & Honors',
    desc: 'Structure and tier extracurriculars, leadership initiatives, competitions, and research projects.',
    action: 'Score Activities',
    screen: 'activities',
    image: roboticsImg,
    tone: 'bg-[var(--c-surface-2)] text-[var(--c-ink)]',
  },
  {
    title: 'Spike Diagnostic',
    desc: 'Uncover your narrative archetype, Ivy rigor score, vulnerability gaps, and college tier matches.',
    action: 'View Diagnostic',
    screen: 'results',
    image: debateImg,
    tone: 'bg-[#2436b8] text-white',
  },
  {
    title: 'Admission Coach',
    desc: 'Get instant essay feedback, brainstorm spike initiatives, and refine Common App descriptions.',
    action: 'Chat With Coach',
    screen: 'coach',
    image: letterImg,
    tone: 'bg-[#ffb548] text-[#1c1100]',
  },
];

/** Four phases as sheets that stack over one another while scrolling. */
export const JourneyStack: React.FC<{ onNavigate: (screen: ActiveScreen) => void }> = ({ onNavigate }) => (
  <section id="how-it-works" className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-24 md:py-36 scroll-mt-16">
    <h2 className="title-card text-[clamp(2.25rem,5.6vw,5rem)] text-white max-w-[16ch]">
      The Journey to Your Dream College
    </h2>
    <p className="mt-6 text-[18px] text-slate-300 leading-relaxed max-w-[56ch]">
      A calibrated, four-phase path designed to highlight your spike and optimize admissions odds at top-tier universities.
    </p>

    <ol className="mt-16 flex flex-col gap-8">
      {phases.map((phase, i) => (
        <li key={phase.title} className="sticky" style={{ top: `${5 + i * 1.25}rem` }}>
          <button
            onClick={() => onNavigate(phase.screen)}
            className={`group w-full min-h-[56svh] overflow-hidden rounded-[1.75rem] text-left grid md:grid-cols-2 cursor-pointer border border-[var(--c-line)] shadow-[0_-24px_60px_-30px_rgb(3_6_24/0.55)] ${phase.tone}`}
          >
            <span className="relative block h-52 md:h-auto md:order-last overflow-hidden">
              <img src={phase.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            <span className="flex flex-col justify-between gap-10 p-7 md:p-12">
              <span className="flex items-start justify-between gap-6">
                <h3 className="title-card text-[clamp(2rem,4.2vw,3.75rem)] max-w-[11ch]">{phase.title}</h3>
                <span className="title-card tabular-nums text-[clamp(2rem,4.2vw,3.75rem)] opacity-45" aria-hidden="true">
                  {i + 1}
                </span>
              </span>
              <span className="flex flex-col items-start gap-6">
                <span className="text-[17px] md:text-[19px] leading-relaxed max-w-[44ch]">{phase.desc}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-[16px] whitespace-nowrap">
                  {phase.action}
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1.5" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  </section>
);
