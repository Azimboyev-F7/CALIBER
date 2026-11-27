import React from 'react';

interface ProfileGateOverlayProps {
  onNavigateToBuilder: () => void;
}

export function ProfileGateOverlay({ onNavigateToBuilder }: ProfileGateOverlayProps) {
  return (
    <div className="absolute inset-0 z-20 backdrop-blur-[3px] bg-[var(--c-bg)]/75 flex items-center justify-center">
      <div className="surface rounded-xl p-7 md:p-8 max-w-sm w-full mx-4 shadow-[0_24px_48px_-12px_rgba(22,24,29,0.12)]">
        <h2 className="font-display text-[20px] font-semibold text-white mb-2">Set Up Your Profile First</h2>
        <p className="text-slate-300 text-[14px] leading-relaxed mb-6">
          To unlock your personalized admissions dashboard, please fill out your academic
          information in the Profile Builder.
        </p>

        <button
          onClick={onNavigateToBuilder}
          className="w-full py-2.5 rounded-lg text-[14px] font-semibold glass-btn-primary cursor-pointer"
        >
          Go to Profile Builder
        </button>
      </div>
    </div>
  );
}
