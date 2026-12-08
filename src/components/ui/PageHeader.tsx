import React from 'react';
import { PhotoBanner } from './PhotoBanner';

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  image?: string;
  imagePosition?: string;
}

/** The title block every inner screen opens with, over a photograph when one is given. */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions, image, imagePosition }) => {
  const content = (
    <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div>
        <h1 className="title-card text-[clamp(2.25rem,5vw,4.25rem)] text-white">{title}</h1>
        {description && <p className="mt-4 text-[16px] text-slate-300 leading-relaxed max-w-[60ch]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );

  return image ? <PhotoBanner src={image} position={imagePosition}>{content}</PhotoBanner> : content;
};
