import React from 'react';
import { CAMPUS_PHOTOS } from '../../data/campusPhotos';

/** Attribution required by the photos' Creative Commons licences. */
export const PhotoCredits: React.FC = () => (
  <details className="max-w-[1320px] mx-auto px-5 md:px-10 mt-6 text-[13px] text-slate-400">
    <summary className="cursor-pointer">Photo credits</summary>
    <p className="mt-3">Campus photos from Wikimedia Commons, resized and cropped. Student scenes are AI-generated.</p>
    <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {CAMPUS_PHOTOS.map(({ id, label, credit }) =>
        credit ? (
          <li key={id}>
            <a href={credit.source} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              {label}
            </a>
            : {credit.author}, {credit.license}
          </li>
        ) : null,
      )}
    </ul>
  </details>
);
