import React, { useEffect, useState } from 'react';
import { fetchProUntil, formatUzDate } from '../utils/proClaim';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Check = () => (
  <span className="material-symbols-outlined text-[17px] text-slate-400 mt-px" aria-hidden="true">
    check
  </span>
);

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const [contactMessageVisible, setContactMessageVisible] = useState(false);
  const [proUntil, setProUntil] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    fetchProUntil(controller.signal).then(setProUntil);
    return () => controller.abort();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--c-scrim)] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-title"
    >
      <div className="glass-modal rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto animate-fade-up">
        <div className="flex items-start justify-between px-6 pt-6 md:px-8 md:pt-7">
          <div>
            <h3 id="upgrade-title" className="font-display text-[22px] font-semibold text-white">
              Caliber Premium
            </h3>
            <p className="mt-2 text-[14px] text-slate-300 leading-relaxed max-w-[52ch]">
              Unlock institutional-grade AI models trained on over 250,000 verified top-20 college admissions decisions.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-white p-1.5 -mr-1.5 rounded-md hover:bg-white/5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 mt-6 border-t border-[var(--c-line)]">
          <div className="px-6 py-6 md:px-8 md:border-r border-[var(--c-line)]">
            <p className="text-[13px] text-slate-400">Current Plan</p>
            <h4 className="font-display text-[17px] font-semibold text-white mt-1">Free Tier</h4>
            <p className="font-display text-[32px] font-semibold text-white mt-3 tabular-nums">$0</p>
            <ul className="mt-5 space-y-2.5 text-[14px] text-slate-300">
              <li className="flex gap-2"><Check /> Basic Academic Rigor &amp; EC scoring</li>
              <li className="flex gap-2"><Check /> Up to 5 activity slots</li>
              <li className="flex gap-2"><Check /> Standard spike categorization</li>
            </ul>
          </div>

          <div className="px-6 py-6 md:px-8 border-t md:border-t-0 border-[var(--c-line)] bg-[var(--c-surface-2)]">
            <p className="text-[13px] text-slate-400">Admissions Pro · Most Popular</p>
            <h4 className="font-display text-[17px] font-semibold text-white mt-1">Unlimited Pro</h4>
            <p className="font-display text-[32px] font-semibold text-white mt-3 tabular-nums">
              $19 <span className="font-sans text-[14px] font-normal text-slate-300">/ month</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-[14px] text-slate-200">
              <li className="flex gap-2"><Check /> Deep Gemini 2.5 Flash Reasoning</li>
              <li className="flex gap-2"><Check /> Full 10 Common App slots + AI Polisher</li>
              <li className="flex gap-2"><Check /> Ivy League &amp; T20 probability matrix</li>
              <li className="flex gap-2"><Check /> Rec Letters &amp; Spike Playbook</li>
            </ul>
            <div className="mt-6">
              {proUntil ? (
                <p className="w-full py-2.5 text-center font-medium rounded-lg text-[14px] border border-[var(--c-line-strong)] text-white">
                  Pro faol: {formatUzDate(proUntil)} gacha
                </p>
              ) : (
                <button
                  onClick={() => {
                    setContactMessageVisible(true);
                  }}
                  className="w-full py-2.5 glass-btn-primary font-semibold rounded-lg text-[14px] cursor-pointer"
                >
                  Start 7-Day Free Trial
                </button>
              )}
              {!proUntil && contactMessageVisible && (
                <p className="mt-3 text-[14px] text-slate-200 leading-relaxed">
                  To subscribe, contact our CEO on Telegram:{' '}
                  <a
                    href="https://t.me/Azimboyev_F7"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-white underline underline-offset-4 decoration-[var(--c-accent)]"
                  >
                    @Azimboyev_F7
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-[13px] text-slate-400 px-6 py-4 md:px-8 border-t border-[var(--c-line)]">
          <span>Cancel anytime. No lock-in contracts.</span>
          <button onClick={onClose} className="hover:text-white cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
