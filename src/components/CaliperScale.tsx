import React from 'react';

interface CaliperScaleProps {
  /** Value on a 0-100 scale. Clamped. */
  value: number;
  label?: string;
  /** Text shown at the right end, e.g. "82" or "53%". Defaults to the rounded value. */
  readout?: string;
  className?: string;
}

/**
 * Caliber's measuring scale: ruled ticks, a quiet fill and one amber pointer.
 * Replaces glowing progress bars and rings for scores and rates.
 */
export const CaliperScale: React.FC<CaliperScaleProps> = ({ value, label, readout, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const shown = readout ?? String(Math.round(clamped));

  return (
    <div className={className}>
      {label !== undefined && (
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-[13px] text-slate-300">{label}</span>
          <span className="font-display text-[15px] font-semibold text-white tabular-nums">{shown}</span>
        </div>
      )}
      <div
        className="caliper"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={label}
      >
        <div className="caliper-fill" style={{ width: `${clamped}%` }} />
        <div className="caliper-pointer" style={{ left: `${clamped}%` }} />
      </div>
    </div>
  );
};
