import React, { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { AdmissionsAnalysis } from '../../types';
import { CaliperScale } from '../CaliperScale';
import { ScoreEvaluationBadge } from '../ScoreEvaluationBadge';

const CountUp: React.FC<{ value: number }> = ({ value }) => {
  const still = useReducedMotion();
  const count = useMotionValue(still ? value : 0);
  const shown = useTransform(count, (v) => Math.round(v));

  useEffect(() => {
    if (still) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [value, still, count]);

  return <motion.span>{shown}</motion.span>;
};

/** The three profile scores, set large enough to read across the room. */
export const ScoreStage: React.FC<{ analysis: AdmissionsAnalysis }> = ({ analysis }) => {
  const scores = [
    { label: 'Academic Rigor', value: analysis.academicRigorScore, badge: 'calculated' as const },
    { label: 'Extracurricular Depth', value: analysis.extracurricularDepthScore, badge: 'calculated' as const },
    { label: 'Narrative Cohesion', value: analysis.narrativeCohesionScore, badge: 'ai-evaluated' as const },
  ];

  return (
    <dl className="grid sm:grid-cols-3 gap-px bg-[var(--c-line)] border-y border-[var(--c-line)]">
      {scores.map((score) => (
        <div key={score.label} className="bg-[var(--c-bg)] py-7 sm:px-7 sm:first:pl-0 sm:last:pr-0">
          <dt className="flex items-center gap-2 text-[14px] text-slate-300">
            {score.label}
            <ScoreEvaluationBadge type={score.badge} />
          </dt>
          <dd className="mt-2">
            <span className="title-card tabular-nums text-white text-[clamp(4rem,9vw,7.5rem)]">
              <CountUp value={score.value} />
            </span>
            <CaliperScale value={score.value} className="mt-3" />
          </dd>
        </div>
      ))}
    </dl>
  );
};
