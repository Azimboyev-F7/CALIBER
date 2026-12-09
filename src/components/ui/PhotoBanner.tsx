import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

interface PhotoBannerProps {
  src: string;
  /** CSS object-position, so faces and towers stay in frame. */
  position?: string;
  caption?: string;
  children: React.ReactNode;
}

/** A photograph with content on its lower edge. It does not clip, so menus inside can overflow. */
export const PhotoBanner: React.FC<PhotoBannerProps> = ({ src, position = '50% 30%', caption, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const progress = useMotionValue(0.5);
  const smooth = useSpring(progress, { stiffness: 140, damping: 26, mass: 0.4 });
  const y = useTransform(smooth, [0, 1], ['-7%', '7%']);

  // Progress is how far the banner has travelled through the scrolling screen.
  useEffect(() => {
    const el = ref.current;
    const scroller = el?.closest('main');
    if (!el || !scroller || still) return;
    const update = () => {
      const box = el.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      const travelled = (view.bottom - box.top) / (view.height + box.height);
      progress.set(Math.min(1, Math.max(0, travelled)));
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [progress, still]);

  return (
    <div ref={ref} className="on-hero relative z-10 rounded-[1.75rem] min-h-[300px] md:min-h-[380px] flex flex-col justify-end p-5 md:p-10 pt-24 md:pt-28 text-[var(--c-ink)] print:min-h-0 print:p-0 print:text-black print:[&_*]:!text-black">
      <div className="absolute inset-0 -z-10 overflow-hidden rounded-[1.75rem] print:hidden">
        <motion.img
          src={src}
          alt=""
          className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover will-change-transform"
          style={{ objectPosition: position, y: still ? 0 : y }}
        />
      </div>
      <div className="absolute inset-0 -z-10 rounded-[1.75rem] bg-gradient-to-t from-[#070b1f]/95 via-[#070b1f]/35 to-transparent print:hidden" />
      <div className="absolute inset-0 -z-10 rounded-[1.75rem] bg-gradient-to-r from-[#070b1f]/75 via-[#070b1f]/20 to-transparent print:hidden" />
      {caption && (
        <span className="absolute top-4 right-4 rounded-full bg-[#070b1f]/75 px-3 py-1 text-[13px] font-medium text-white print:hidden">{caption}</span>
      )}
      {children}
    </div>
  );
};
