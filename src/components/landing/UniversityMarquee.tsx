import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

import { CAMPUS_PHOTOS } from '../../data/campusPhotos';

const featured = ['mit', 'harvard', 'stanford', 'yale', 'princeton', 'oxford', 'columbia', 'cambridge'];
const campuses = featured.flatMap((id) => CAMPUS_PHOTOS.filter((photo) => photo.id === id));

/** Campus photographs drifting sideways with the scroll. */
export const UniversityMarquee: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['0%', '-55%']);

  return (
    <section ref={ref} className="overflow-hidden py-16 md:py-24 border-y border-[var(--c-line)]">
      <p className="max-w-[1320px] mx-auto px-5 md:px-10 mb-6 text-[15px] text-slate-400">
        Calibrated for applicant pools at leading universities
      </p>
      <motion.ul
        className={`flex gap-4 md:gap-6 px-5 md:px-10 ${still ? 'flex-wrap' : 'w-max'}`}
        style={{ x }}
      >
        {campuses.map((campus) => (
          <li key={campus.id} className="w-[clamp(250px,34vw,480px)] shrink-0">
            <img src={campus.src} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover rounded-[1.25rem]" />
            <p className="title-card text-[clamp(1.5rem,2.6vw,2.25rem)] text-white mt-3">{campus.label}</p>
          </li>
        ))}
      </motion.ul>
    </section>
  );
};
