import React, { useEffect, useState } from 'react';
import stanfordImg from '../assets/universities/stanford.jpg';
import mitImg from '../assets/universities/mit.jpg';

interface UniversitySlide {
  id: string;
  name: string;
  image: string;
  alt: string;
}

const UNIVERSITIES: UniversitySlide[] = [
  {
    id: 'stanford',
    name: 'Stanford University',
    image: stanfordImg,
    alt: 'Aerial campus view of Stanford University Hoover Tower and Quad',
  },
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology',
    image: mitImg,
    alt: 'Historic Neoclassical Great Dome and Building 10 at MIT',
  },
];

export const UniversityHeroBackground: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % UNIVERSITIES.length);
    }, 9000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {UNIVERSITIES.map((univ, index) => (
        <img
          key={univ.id}
          src={univ.image}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1500ms] ease-out ${
            index === activeIndex ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ filter: 'saturate(0.55) contrast(0.95) brightness(1.05)' }}
        />
      ))}

      {/* Paper wash: opaque on the reading side, the photo shows through on the right */}
      <div className="absolute inset-0 bg-[var(--c-bg)]/35" />
      {/* Phones: the text spans the full width, so wash the whole photo */}
      <div className="absolute inset-0 bg-[var(--c-bg)]/85 md:hidden" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, var(--c-bg) 0%, color-mix(in srgb, var(--c-bg) 94%, transparent) 42%, color-mix(in srgb, var(--c-bg) 45%, transparent) 72%, color-mix(in srgb, var(--c-bg) 15%, transparent) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{ background: 'linear-gradient(to bottom, transparent, var(--c-bg))' }}
      />
    </div>
  );
};
