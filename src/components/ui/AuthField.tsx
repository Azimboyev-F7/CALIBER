import React, { useState } from 'react';

interface AuthFieldProps {
  id: string;
  label: string;
  type: 'text' | 'email' | 'password';
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  hint?: string;
}

/** A large labelled input. Password fields can be revealed, which replaces typing them twice. */
export const AuthField: React.FC<AuthFieldProps> = ({ id, label, type, onChange, hint, ...input }) => {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-medium text-slate-200 mb-1.5">{label}</label>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          required
          autoCapitalize="none"
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          className={`input-minimal w-full rounded-xl px-4 py-3 text-[16px] ${isPassword ? 'pr-16' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((on) => !on)}
            aria-pressed={revealed}
            aria-label="Show password"
            className="absolute inset-y-0 right-0 px-4 text-[13px] font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            {revealed ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-[13px] text-slate-400">{hint}</p>}
    </div>
  );
};
