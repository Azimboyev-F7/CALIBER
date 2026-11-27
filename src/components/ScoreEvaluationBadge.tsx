import React from 'react';

interface ScoreEvaluationBadgeProps {
  type: 'calculated' | 'ai-evaluated';
  className?: string;
  showIcon?: boolean;
}

export const ScoreEvaluationBadge: React.FC<ScoreEvaluationBadgeProps> = ({
  type,
  className = '',
  showIcon = false
}) => {
  if (type === 'calculated') {
    return (
      <span
        className={`inline-flex items-center gap-1 text-[12px] text-slate-400 select-none cursor-help ${className}`}
        title="Calculated deterministically from your GPA, test scores, and activity records"
      >
        {showIcon && <span className="material-symbols-outlined text-[12.5px] text-slate-400">calculate</span>}
        <span>· Calculated</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-[12px] text-slate-400 select-none cursor-help ${className}`}
      title="AI-Evaluated qualitative assessment of narrative fit and thematic synergy"
    >
      {showIcon && <span className="material-symbols-outlined text-[12.5px] text-slate-400">straighten</span>}
      <span>· AI-evaluated</span>
    </span>
  );
};
