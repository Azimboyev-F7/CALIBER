import React, { useMemo, useState } from 'react';
import { UNIVERSITIES_DATABASE, UniversityInfo } from '../data/universitiesDatabase';
import { ActiveScreen } from '../types';

interface CollegeDiscoveryExplorerProps {
  onNavigate: (screen: ActiveScreen) => void;
}

const parseRate = (value: string) => Number.parseFloat(value.replace(/[^0-9.]/g, '')) || 100;

export const CollegeDiscoveryExplorer: React.FC<CollegeDiscoveryExplorerProps> = ({ onNavigate }) => {
  const [major, setMajor] = useState('All majors');
  const [setting, setSetting] = useState('Any campus setting');
  const [category, setCategory] = useState('all');

  const majors = useMemo(() => [
    'Computer Science', 'Engineering', 'Business', 'Economics', 'Biology',
    'Psychology', 'Mathematics', 'Physics', 'Chemistry', 'Political Science',
    'Communications', 'English', 'Nursing', 'Neuroscience', 'Data Science'
  ], []);

  const matchesMajor = (university: UniversityInfo) => 
    major === 'All majors' || university.popularMajors.some((item) => item.toLowerCase().includes(major.toLowerCase()));

  const results = useMemo(() => 
    UNIVERSITIES_DATABASE.filter(
      (university) => 
        matchesMajor(university) && 
        (setting === 'Any campus setting' || university.setting === setting) && 
        (category === 'all' || university.category === category)
    ).sort((a, b) => parseRate(a.acceptanceRate) - parseRate(b.acceptanceRate)).slice(0, 4), 
    [major, setting, category]
  );

  const selectClass =
    'input-minimal w-full px-3 py-2.5 text-[14px] cursor-pointer';

  return (
    <section className="py-24 md:py-36 scroll-mt-16">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
            <h2 className="title-card text-[clamp(2.25rem,4.6vw,4rem)] text-white">
              Discover your college universe
            </h2>
            <p className="mt-4 text-[16px] text-slate-300 leading-relaxed max-w-[46ch]">
              Filter 1,200+ universities by academic major, setting, and selectivity tier to preview your potential target list.
            </p>

            <div className="mt-8 grid gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-slate-300">Intended Field of Study</span>
                <select value={major} onChange={(event) => setMajor(event.target.value)} className={selectClass}>
                  <option>All majors</option>
                  {majors.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-slate-300">Campus Environment</span>
                <select value={setting} onChange={(event) => setSetting(event.target.value)} className={selectClass}>
                  <option>Any campus setting</option>
                  <option>Urban</option>
                  <option>Suburban</option>
                  <option>College Town</option>
                  <option>Rural</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-slate-300">Selectivity Range</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className={selectClass}>
                  <option value="all">Every selectivity level</option>
                  <option value="reach">Highly selective (Reach &lt; 15%)</option>
                  <option value="target">Competitive target (Target 15% - 40%)</option>
                  <option value="safety">More accessible (Safety &gt; 40%)</option>
                </select>
              </label>
            </div>
          </div>

          <div>
            <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_auto] gap-4 pb-2 border-b border-[var(--c-line-strong)] text-[13px] text-slate-400">
              <span>University</span>
              <span>Admit rate</span>
            </div>

            <ul>
              {results.map((university) => (
                <li key={university.id} className="border-b border-[var(--c-line)]">
                  <button
                    onClick={() => onNavigate('colleges')}
                    className="group w-full text-left py-6 grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center cursor-pointer"
                  >
                    <span>
                      <span className="block title-card text-[clamp(1.5rem,3vw,2.5rem)] text-white group-hover:underline underline-offset-4 decoration-[var(--c-line-strong)]">
                        {university.shortName}
                      </span>
                      <span className="block text-[13px] text-slate-400 mt-0.5">
                        {university.location} · {university.setting}
                      </span>
                      <span className="block text-[13px] text-slate-300 mt-1.5">
                        {university.popularMajors.slice(0, 2).join(' · ')}
                      </span>
                    </span>
                    <span className="title-card text-[clamp(1.5rem,3vw,2.5rem)] text-[var(--c-accent)] tabular-nums">
                      {university.acceptanceRate}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {results.length === 0 && (
              <div className="py-10">
                <p className="text-[14px] text-slate-300">No universities match this filter combination.</p>
                <button
                  onClick={() => { setMajor('All majors'); setSetting('Any campus setting'); setCategory('all'); }}
                  className="mt-2 text-[14px] font-medium text-white underline underline-offset-4 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-5">
              <span className="text-[13px] text-slate-400">
                Displaying {results.length} curated institutions from Caliber&apos;s admissions dataset.
              </span>
              <button
                onClick={() => onNavigate('colleges')}
                className="glass-btn-secondary text-[14px] font-medium px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Explore Complete University Directory
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
