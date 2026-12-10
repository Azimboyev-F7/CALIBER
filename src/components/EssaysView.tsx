import React, { useEffect, useState } from 'react';
import { EssayVideo, fetchEssayVideos } from '../utils/essayVideos';
import { PageHeader } from './ui/PageHeader';
import { ESSAY_CATEGORIES, EssayCategory } from '../utils/essayCategories';

export const EssaysView: React.FC<{ onOpenUpgrade: () => void }> = ({ onOpenUpgrade }) => {
  const [state, setState] = useState<{ pro: boolean; videos: EssayVideo[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Essays -> a step -> its videos. null shows the list of steps.
  const [step, setStep] = useState<EssayCategory | null>(null);
  const current = ESSAY_CATEGORIES.find((item) => item.id === step);
  const inStep = (id: EssayCategory) => state?.videos.filter((video) => video.category === id) ?? [];
  const videos = step ? inStep(step) : [];
  const countLabel = (count: number) => (count === 0 ? 'Coming soon' : count === 1 ? '1 video' : `${count} videos`);

  useEffect(() => {
    let active = true;
    fetchEssayVideos()
      .then((data) => active && setState(data))
      .catch((reason) => active && setError(reason.message));
    return () => { active = false; };
  }, []);

  return (
    <div className="h-full">
      <div className="max-w-[1320px] mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-6">
        {current ? (
          <div className="flex flex-col items-start gap-3">
            <button onClick={() => setStep(null)} className="-ml-1 py-2 pr-3 flex items-center gap-1 text-[14px] font-semibold text-slate-300 hover:text-white cursor-pointer">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
              All steps
            </button>
            <h1 className="title-card text-[clamp(1.6rem,4vw,3rem)] text-white">{current.label}</h1>
          </div>
        ) : (
          <PageHeader title="Essays" description="Short videos on writing application essays that sound like you." />
        )}

        {error && <p role="alert" className="text-[14px] text-slate-300">{error}</p>}
        {!error && !state && <p className="text-[14px] text-slate-400">Loading videos…</p>}

        {state && !state.pro && (
          <div className="glass-card rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[14px] text-slate-200">Essay videos are part of Caliber Pro.</p>
            <button onClick={onOpenUpgrade} className="glass-btn-primary px-4 py-2.5 rounded-xl text-[13px] font-bold cursor-pointer">
              Upgrade to Pro
            </button>
          </div>
        )}

        {!current && (
          <ol className="flex flex-col gap-3 md:max-w-[720px]">
            {ESSAY_CATEGORIES.map((item, index) => (
              <li key={item.id}>
                <button
                  onClick={() => setStep(item.id)}
                  className="w-full flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] p-4 text-left cursor-pointer transition-colors"
                >
                  <span className="shrink-0 w-10 h-10 rounded-full border border-[var(--c-line-strong)] flex items-center justify-center text-[16px] font-bold text-[var(--c-accent)]" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[12.5px] text-slate-400">Step {index + 1}</span>
                    <span className="block text-[16px] font-bold text-white leading-snug">{item.label}</span>
                    {state && <span className="block mt-0.5 text-[12.5px] text-slate-400">{countLabel(inStep(item.id).length)}</span>}
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-slate-400" aria-hidden="true">chevron_right</span>
                </button>
              </li>
            ))}
          </ol>
        )}

        {current && state && videos.length === 0 && <p className="text-[14px] text-slate-400">No videos in this step yet. Check back soon.</p>}

        {videos.length > 0 && (
          <ul className="grid gap-5 md:grid-cols-2">
            {videos.map((video) => (
              <li key={video.id} className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
                {video.url ? (
                  <video src={video.url} controls playsInline preload="metadata" aria-label={video.title} className="w-full aspect-video bg-black" />
                ) : (
                  <div className="w-full aspect-video flex items-center justify-center bg-[var(--c-surface-2)]">
                    <span className="material-symbols-outlined text-[40px] text-slate-500" aria-label="Locked">lock</span>
                  </div>
                )}
                <div className="p-4">
                  <h3 className="text-[16px] font-bold text-white">{video.title}</h3>
                  {video.description && <p className="mt-1 text-[13px] text-slate-300 whitespace-pre-line">{video.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
