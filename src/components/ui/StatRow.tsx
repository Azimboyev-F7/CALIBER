import React from 'react';

export interface Stat {
  label: string;
  value: React.ReactNode;
  note?: string;
}

/** Large figures separated by hairlines. */
export const StatRow: React.FC<{ stats: Stat[] }> = ({ stats }) => (
  <dl className="grid grid-cols-2 md:grid-flow-col md:auto-cols-fr md:grid-cols-none gap-px bg-[var(--c-line)] border-y border-[var(--c-line)]">
    {stats.map((stat) => (
      <div key={stat.label} className="bg-[var(--c-bg)] py-6 px-4 first:pl-0 flex flex-col gap-2">
        <dt className="text-[14px] text-slate-300">{stat.label}</dt>
        <dd className="title-card tabular-nums text-white text-[clamp(2.5rem,5vw,4.5rem)]">{stat.value}</dd>
        {stat.note && <dd className="text-[13px] text-slate-400">{stat.note}</dd>}
      </div>
    ))}
  </dl>
);
