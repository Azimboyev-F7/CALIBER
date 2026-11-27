import React from 'react';
import { ActiveScreen, UserProfile, AuthUser } from '../types';

interface SidebarProps {
  currentScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  userProfile: UserProfile;
  onOpenUpgrade: () => void;
  currentUser?: AuthUser | null;
  onSignOut?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onNavigate,
  userProfile,
  onOpenUpgrade,
  currentUser,
  onSignOut
}) => {
  const navItems: Array<{ id: ActiveScreen; label: string; icon: string }> = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'coach', label: 'Admission coach', icon: 'psychology' },
    { id: 'colleges', label: 'Target Universities', icon: 'school' },
    { id: 'builder', label: 'Profile Builder', icon: 'edit_note' },
    { id: 'activities', label: 'My Activities', icon: 'history_edu' },
    { id: 'results', label: 'Results & Spike', icon: 'insights' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  const itemClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] transition-colors text-left cursor-pointer ${
      isActive ? 'bg-[var(--c-surface-2)] text-white font-medium' : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
    }`;

  return (
    <nav className="hidden md:flex flex-col px-3 py-4 gap-1 border-r border-[var(--c-line)] fixed left-0 top-0 h-full w-60 bg-[var(--c-bg)] z-50 select-none">
      <button
        type="button"
        onClick={() => onNavigate('landing')}
        className="wordmark text-[13px] text-left px-3 pt-1 pb-6 cursor-pointer hover:opacity-80 transition-opacity"
      >
        Caliber
      </button>

      <div className="flex flex-col gap-0.5 flex-1">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={itemClass(isActive)}
            >
              <span
                className={`material-symbols-outlined text-[19px] ${isActive ? 'text-[var(--c-accent)]' : 'text-slate-400'}`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}

        {!currentUser && (
          <button onClick={() => onNavigate('auth')} className={itemClass(currentScreen === 'auth')}>
            <span className="material-symbols-outlined text-[19px] text-slate-400" aria-hidden="true">login</span>
            <span>Sign In / Register</span>
          </button>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-3">
        <button
          onClick={onOpenUpgrade}
          className="w-full glass-btn-secondary py-2 px-3 rounded-lg text-[13px] font-medium cursor-pointer"
        >
          Upgrade to Pro
        </button>

        <div className="border-t border-[var(--c-line)] pt-2 flex flex-col gap-0.5">
          <button
            onClick={() => onNavigate('coach')}
            className="flex items-center gap-2.5 px-3 py-1.5 text-slate-400 hover:text-white text-[13px] transition-colors rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">help</span>
            <span>Help &amp; Admissions AI</span>
          </button>

          {currentUser && onSignOut ? (
            <button
              onClick={onSignOut}
              className="flex items-center gap-2.5 px-3 py-1.5 text-slate-400 hover:text-white text-[13px] transition-colors rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">logout</span>
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigate('landing')}
              className="flex items-center gap-2.5 px-3 py-1.5 text-slate-400 hover:text-white text-[13px] transition-colors rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">logout</span>
              <span>Exit App</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 px-3 pt-3 border-t border-[var(--c-line)] min-w-0">
          <img
            className="w-7 h-7 rounded-full object-cover border border-[var(--c-line-strong)] shrink-0"
            src={currentUser?.avatarUrl || userProfile.avatarUrl}
            alt=""
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-medium text-slate-200 truncate">
              {currentUser ? currentUser.name || currentUser.email.split('@')[0] : userProfile.name}
            </span>
            <span className="text-[13px] text-slate-400 truncate">
              {currentUser ? 'Supabase Auth' : `Class of '${userProfile.graduationYear.slice(-2)}`}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
};
