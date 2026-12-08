import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { CaliperScale } from '../CaliperScale';

// Illustrative reading, labelled as a sample in the UI.
const reading = [
  { label: 'Academics', value: 82 },
  { label: 'Activities', value: 64 },
  { label: 'Honors', value: 41 },
];
const verdict = 'Strongest area: academics. Biggest gap: honors and recognition.';

/** The pinned scene: one caliper sweeps across the profile as the page scrolls. */
export const ReadingScene: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const value = useTransform(scrollYProgress, [0, 0.22, 0.4, 0.55, 0.72, 0.87], [0, 82, 82, 64, 64, 41]);
  const shown = useTransform(value, (v) => Math.round(v));
  const position = useTransform(value, (v) => `${v}%`);
  const verdictOpacity = useTransform(scrollYProgress, [0.84, 0.94], [0, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(p < 0.4 ? 0 : p < 0.72 ? 1 : 2));

  const heading = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
      <h2 className="title-card text-[clamp(2rem,4.4vw,4rem)] text-white">Profile reading</h2>
      <span className="text-[14px] text-slate-400">Sample student</span>
    </div>
  );

  if (still) {
    return (
      <section id="reading" className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-24 scroll-mt-16">
        {heading}
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {reading.map((row) => (
            <CaliperScale key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
        <p className="mt-8 text-[18px] text-slate-300">{verdict}</p>
      </section>
    );
  }

  return (
    <section ref={ref} id="reading" className="relative h-[340vh]">
      <p className="sr-only">
        Sample student. {reading.map((r) => `${r.label} ${r.value} out of 100.`).join(' ')} {verdict}
      </p>
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center gap-6 md:gap-10 max-w-[1320px] mx-auto px-5 md:px-10 pt-16" aria-hidden="true">
        {heading}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <motion.span className="title-card tabular-nums text-white text-[clamp(8rem,30vw,22rem)] leading-[0.82]">
            {shown}
          </motion.span>
          <ul className="flex md:flex-col gap-4 md:gap-1 md:text-right md:pb-3">
            {reading.map((row, i) => (
              <li
                key={row.label}
                className={`title-card text-[clamp(1.25rem,3.2vw,3rem)] transition-colors duration-300 ${
                  i === active ? 'text-[var(--c-accent)]' : 'text-slate-600'
                }`}
              >
                {row.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative h-20 md:h-28 border-b-2 border-[var(--c-ink-3)] ruler">
          <motion.div className="absolute left-0 bottom-0 h-1.5 bg-[var(--c-accent)]" style={{ width: position }} />
          <motion.div className="absolute -top-6 bottom-0 w-[3px] -ml-[1.5px] bg-[var(--c-accent)]" style={{ left: position }} />
        </div>

        <motion.p className="text-[18px] md:text-[24px] text-slate-200 max-w-[40ch]" style={{ opacity: verdictOpacity }}>
          {verdict}
        </motion.p>
      </div>
    </section>
  );
};
