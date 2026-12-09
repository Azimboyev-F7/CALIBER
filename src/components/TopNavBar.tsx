import React, { useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { ActiveScreen, AuthUser } from '../types';
import { ThemeToggle } from './ThemeToggle';

interface TopNavBarProps {
  onNavigate: (screen: ActiveScreen) => void;
  onOpenPricing?: () => void;
  currentUser?: AuthUser | null;
  onSignOut?: () => void;
  hasUnsavedChanges?: boolean;
  saveStatus?: 'saved' | 'saving';
  onReanalyze?: () => void;
  isAnalyzing?: boolean;
}

const navLink =
  'text-[14px] text-slate-300 hover:text-white transition-colors px-1 py-1.5 font-medium cursor-pointer underline-offset-[6px] hover:underline decoration-[var(--c-line-strong)]';

export const TopNavBar: React.FC<TopNavBarProps> = ({
  onNavigate,
  onOpenPricing,
  currentUser,
  onSignOut,
}) => {
  const { scrollY } = useScroll();
  const [overHero, setOverHero] = useState(() => window.scrollY < 40);
  useMotionValueEvent(scrollY, 'change', (y) => setOverHero(y < 40));

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        overHero ? 'on-hero border-transparent bg-transparent' : 'bg-[var(--c-bg)]/90 backdrop-blur-xl border-[var(--c-line)]'
      }`}
    >
      <div className="flex justify-between items-center w-full px-5 md:px-10 max-w-[1320px] mx-auto h-16">
        <button
          type="button"
          className="wordmark text-[14px] cursor-pointer hover:opacity-80 transition-opacity py-2.5 md:py-0"
          onClick={() => onNavigate('landing')}
        >
          Caliber
        </button>

        <div className="hidden md:flex items-center gap-7">
          <a href="#features" className={navLink}>
            Features
          </a>
          <a href="#how-it-works" className={navLink}>
            How it Works
          </a>
          <button onClick={onOpenPricing ? onOpenPricing : () => onNavigate('dashboard')} className={navLink}>
            Pricing
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {currentUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <img
                  src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.email)}`}
                  alt=""
                  className="w-6 h-6 rounded-full border border-[var(--c-line-strong)] object-cover"
                />
                <span className="text-[13px] font-medium text-slate-200 max-w-[100px] truncate hidden sm:inline">
                  {currentUser.name || currentUser.email.split('@')[0]}
                </span>
              </button>

              <button
                onClick={() => onNavigate('dashboard')}
                className="font-semibold text-[13px] glass-btn-primary px-3.5 py-2.5 md:py-1.5 rounded-lg cursor-pointer"
              >
                Dashboard
              </button>

              {onSignOut && (
                <button
                  onClick={onSignOut}
                  title="Sign Out"
                  aria-label="Sign out"
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => onNavigate('auth')}
                className="font-medium text-[13px] text-slate-200 hover:text-white px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Log In
              </button>
              <button
                onClick={() => onNavigate('auth')}
                className="font-semibold text-[13px] glass-btn-primary px-4 py-1.5 rounded-lg cursor-pointer"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
