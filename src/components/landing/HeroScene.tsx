import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import mitImg from '../../assets/universities/mit.jpg';
import { ActiveScreen } from '../../types';

const EASE = [0.16, 1, 0.3, 1] as const;
const headline = ['Get an honest read', 'on your college profile'];

/**
 * Opening shot: the campus at blue hour. Scrolling pushes the camera toward
 * the lit doorway while the title card lifts away.
 */
export const HeroScene: React.FC<{ onNavigate: (screen: ActiveScreen) => void }> = ({ onNavigate }) => {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [1, 1.45]);
  const lift = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -160]);
  const fade = useTransform(scrollYProgress, [0.15, 0.7], still ? [1, 1] : [1, 0]);

  return (
    // The photograph is always a night grade, so this scene keeps light text in both themes.
    <section ref={ref} className="relative min-h-[100svh] -mt-16 overflow-hidden bg-[#070b1f] text-[#f5f3ee] flex items-end">
      <motion.div className="absolute inset-0 origin-[50%_68%]" style={{ scale }} aria-hidden="true">
        <motion.img
          src={mitImg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'saturate(0.45) brightness(1.18) contrast(1.15)' }}
          initial={still ? false : { scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: EASE }}
        />
        <div className="absolute inset-0 bg-[#3348c4] mix-blend-multiply" />
        {/* Lit entrance */}
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{ background: 'radial-gradient(ellipse 24% 20% at 50% 66%, rgb(255 168 56 / 0.9), transparent 70%)' }}
        />
      </motion.div>
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, rgb(7 11 31 / 0.35) 0%, transparent 32%, rgb(7 11 31 / 0.6) 66%, #070b1f 100%)' }}
        aria-hidden="true"
      />

      <motion.div className="relative w-full max-w-[1320px] mx-auto px-5 md:px-10 pb-12 md:pb-16 pt-28" style={{ y: lift, opacity: fade }}>
        <h1 className="title-card text-[clamp(2.5rem,6.4vw,6rem)]">
          {headline.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                initial={still ? false : { y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.15 + i * 0.12 }}
              >
                {line}{' '}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <p className="text-[18px] md:text-[21px] leading-relaxed text-[#d6d8ea] max-w-[48ch]">
            A structured, AI-powered analysis of your academic and extracurricular profile to help you stand out.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onNavigate('builder')}
              className="rounded-full bg-[#ffb548] hover:bg-[#ffc873] text-[#1c1100] font-semibold text-[16px] px-8 py-4 cursor-pointer inline-flex items-center justify-center gap-2 transition-[background-color,transform] active:scale-[0.97]"
            >
              Get Started
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </button>
            <a
              href="#reading"
              className="rounded-full border border-white/35 hover:border-white hover:bg-white/10 font-medium text-[16px] px-8 py-4 text-center transition-colors"
            >
              See How It Works
            </a>
          </div>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-[#c0c4e0]">
          <li>Instant 10-Second Audit</li>
          <li>Ivy &amp; Top-30 Calibration</li>
          <li>100% Private &amp; Client-Side</li>
        </ul>
      </motion.div>
    </section>
  );
};
