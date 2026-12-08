import React from 'react';

interface PhotoBannerProps {
  src: string;
  /** CSS object-position, so faces and towers stay in frame. */
  position?: string;
  caption?: string;
  children: React.ReactNode;
}

/** A photograph with content on its lower edge. It does not clip, so menus inside can overflow. */
export const PhotoBanner: React.FC<PhotoBannerProps> = ({ src, position = '50% 30%', caption, children }) => (
  <div className="on-hero relative z-10 rounded-[1.75rem] min-h-[300px] md:min-h-[380px] flex flex-col justify-end p-5 md:p-10 pt-24 md:pt-28 text-[var(--c-ink)] print:min-h-0 print:p-0 print:text-black print:[&_*]:!text-black">
    <img src={src} alt="" className="absolute inset-0 -z-10 w-full h-full object-cover rounded-[1.75rem] print:hidden" style={{ objectPosition: position }} />
    <div className="absolute inset-0 -z-10 rounded-[1.75rem] bg-gradient-to-t from-[#070b1f]/95 via-[#070b1f]/35 to-transparent print:hidden" />
    <div className="absolute inset-0 -z-10 rounded-[1.75rem] bg-gradient-to-r from-[#070b1f]/75 via-[#070b1f]/20 to-transparent print:hidden" />
    {caption && (
      <span className="absolute top-4 right-4 rounded-full bg-[#070b1f]/75 px-3 py-1 text-[13px] font-medium text-white print:hidden">{caption}</span>
    )}
    {children}
  </div>
);
