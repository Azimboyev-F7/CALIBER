import React from 'react';
import { ESSAY_CATEGORIES } from '../utils/essayCategories';

const Steps: React.FC = () => (
  <ol className="flex flex-col gap-2">
    {ESSAY_CATEGORIES.map((step, index) => (
      <li key={step.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
        <span
          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold ${
            index === 0 ? 'bg-[var(--c-accent)] text-[var(--c-accent-ink)]' : 'border border-[var(--c-line-strong)] text-slate-300'
          }`}
          aria-hidden="true"
        >
          {index + 1}
        </span>
        <span className="text-[14px] font-semibold text-white leading-snug">{step.label}</span>
        {index === 0 && <span className="ml-auto shrink-0 text-[12px] font-semibold text-[var(--c-accent)]">Start here</span>}
      </li>
    ))}
  </ol>
);

/** Dashboard nudge: ties the essay videos to the student's own narrative score. */
export const EssayNudge: React.FC<{ narrativeScore?: number; onStart: () => void }> = ({ narrativeScore, onStart }) => (
  <section aria-labelledby="essay-nudge-title" className="glass-card rounded-xl p-5 md:p-8 grid gap-5 lg:grid-cols-2 lg:gap-10">
    <div className="flex flex-col items-start gap-3">
      <h2 id="essay-nudge-title" className="title-card text-[clamp(1.5rem,3vw,2.25rem)] text-white">
        Scores get you read. Your essay is the part only you can write.
      </h2>
      <p className="text-[14px] text-slate-300 leading-relaxed">
        {typeof narrativeScore === 'number'
          ? `Your Narrative Cohesion is ${narrativeScore}/100. The personal statement is where that story comes together.`
          : 'The personal statement is where your story comes together.'}
      </p>
      <button onClick={onStart} className="glass-btn-primary px-5 py-2.5 rounded-xl text-[14px] font-bold cursor-pointer">
        Start Step 1
      </button>
      <p className="text-[12.5px] text-slate-400">Essay videos are part of Caliber Pro.</p>
    </div>
    <Steps />
  </section>
);

/** Landing page section introducing the essay videos. */
export const EssayShowcase: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <section id="essays" className="py-20 md:py-32 border-t border-[var(--c-line)] scroll-mt-16">
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 grid gap-10 lg:grid-cols-2 lg:gap-16 lg:items-center">
      <div className="flex flex-col items-start gap-4">
        <h2 className="title-card text-[clamp(2.25rem,5.6vw,5rem)] text-white">Write an essay that sounds like you</h2>
        <p className="text-[16px] text-slate-300 leading-relaxed max-w-[52ch]">
          Short videos walk you through your personal statement, one step at a time.
        </p>
        <button onClick={onOpen} className="glass-btn-primary font-semibold text-[14px] px-5 py-2.5 rounded-lg cursor-pointer">
          See the essay steps
        </button>
        <p className="text-[13px] text-slate-400">Included with Caliber Pro.</p>
      </div>
      <Steps />
    </div>
  </section>
);
