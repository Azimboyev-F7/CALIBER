import React from 'react';
import { ThemePreference, useThemePreference } from '../utils/theme';

/** Icon button that switches between light and dark. */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { resolved, setPreference } = useThemePreference();
  const next = resolved === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer ${className}`}
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        {resolved === 'dark' ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
};

const OPTIONS: { value: ThemePreference; label: string; icon: string }[] = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
  { value: 'system', label: 'System', icon: 'contrast' },
];

/** Three-way choice for the Settings screen. */
export const ThemeSelector: React.FC = () => {
  const { preference, setPreference } = useThemePreference();

  return (
    <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-3 gap-2">
      {OPTIONS.map((option) => {
        const selected = preference === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(option.value)}
            className={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-[13px] font-medium transition-colors cursor-pointer ${
              selected
                ? 'border-[var(--c-accent)] bg-[var(--c-surface-2)] text-white'
                : 'border-[var(--c-line-strong)] text-slate-300 hover:text-white hover:bg-[var(--c-surface-2)]'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${selected ? 'text-[var(--c-accent)]' : ''}`}
              aria-hidden="true"
            >
              {option.icon}
            </span>
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
