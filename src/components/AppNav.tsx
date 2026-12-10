import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ActiveScreen, UserProfile, AuthUser } from '../types';
import { ThemeToggle } from './ThemeToggle';

interface AppNavProps {
  currentScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  userProfile: UserProfile;
  onOpenUpgrade: () => void;
  currentUser?: AuthUser | null;
  onSignOut: () => void;
  /** Save state and re-analyze control. */
  status: React.ReactNode;
}

const items: Array<{ id: ActiveScreen; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'builder', label: 'Profile', icon: 'edit_note' },
  { id: 'activities', label: 'Activities', icon: 'history_edu' },
  { id: 'results', label: 'Results', icon: 'insights' },
  { id: 'colleges', label: 'Universities', icon: 'school' },
  { id: 'coach', label: 'Coach', icon: 'psychology' },
  { id: 'essays', label: 'Essays', icon: 'edit_document' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const iconButton =
  'p-2 rounded-full text-slate-400 hover:text-white hover:bg-[var(--c-surface-2)] transition-colors cursor-pointer flex';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = 'text-[20px]' }) => (
  <span className={`material-symbols-outlined ${className}`} aria-hidden="true">{name}</span>
);

/** Top navigation for the signed-in app, with a full-screen menu on small screens. */
export const AppNav: React.FC<AppNavProps> = ({
  currentScreen,
  onNavigate,
  userProfile,
  onOpenUpgrade,
  currentUser,
  onSignOut,
  status,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [currentScreen]);

  const displayName = currentUser ? currentUser.name || currentUser.email.split('@')[0] : userProfile.name;

  return (
    <header className={`shrink-0 relative ${menuOpen ? 'z-[60]' : 'z-40'} bg-[var(--c-bg)] border-b border-[var(--c-line)]`}>
      <div className="h-16 max-w-[1320px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        <button type="button" onClick={() => onNavigate('landing')} className="wordmark text-[13px] cursor-pointer shrink-0">
          Caliber
        </button>

        <nav aria-label="Main" className="hidden xl:flex self-stretch items-stretch gap-1">
          {items.map((item) => {
            const active = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3 text-[14px] font-medium cursor-pointer transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="app-nav-marker"
                    className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-[var(--c-accent)]"
                    transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 whitespace-nowrap">
          {status}
          <ThemeToggle />
          <button onClick={onOpenUpgrade} className="hidden min-[1500px]:block glass-btn-secondary px-4 py-1.5 text-[13px] font-medium cursor-pointer">
            Upgrade to Pro
          </button>
          {currentUser ? (
            <button onClick={onSignOut} className={`hidden xl:flex ${iconButton}`} title={`Sign out ${displayName}`} aria-label="Sign out">
              <Icon name="logout" />
            </button>
          ) : (
            <button onClick={() => onNavigate('auth')} className="hidden xl:block glass-btn-primary px-4 py-1.5 text-[13px] font-semibold cursor-pointer">
              Sign In
            </button>
          )}
          <img
            src={currentUser?.avatarUrl || userProfile.avatarUrl}
            alt={displayName}
            title={displayName}
            className="hidden sm:block w-8 h-8 rounded-full object-cover border border-[var(--c-line-strong)]"
          />
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className={`xl:hidden ${iconButton}`}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="text-[24px]" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Main" className="xl:hidden fixed inset-x-0 top-16 bottom-0 bg-[var(--c-bg)] px-4 py-4 flex flex-col overflow-y-auto">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => { onNavigate(item.id); setMenuOpen(false); }}
              aria-current={currentScreen === item.id ? 'page' : undefined}
              className={`title-card text-[28px] py-3 text-left flex items-center gap-4 ${
                currentScreen === item.id ? 'text-[var(--c-accent)]' : 'text-white'
              }`}
            >
              <Icon name={item.icon} className="text-[24px]" />
              {item.label}
            </button>
          ))}
          <div className="mt-auto pt-4 flex flex-col gap-2">
            <button onClick={() => { onOpenUpgrade(); setMenuOpen(false); }} className="glass-btn-secondary py-3 font-medium">
              Upgrade to Pro
            </button>
            <button onClick={() => (currentUser ? onSignOut() : onNavigate('auth'))} className="glass-btn-secondary py-3 font-medium">
              {currentUser ? 'Sign Out' : 'Sign In / Register'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
