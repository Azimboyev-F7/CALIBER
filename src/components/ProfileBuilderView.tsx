import React, { useState } from 'react';
import { ActiveScreen, UserProfile } from '../types';
import { AICollegeRecommendationsCard } from './AICollegeRecommendationsCard';
import studyingImg from '../assets/scenes/studying.jpg';
import { PageHeader } from './ui/PageHeader';

interface ProfileBuilderViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onNavigate: (screen: ActiveScreen) => void;
  onRunAnalysis?: () => void;
  isAnalyzing?: boolean;
  hasUnsavedChanges?: boolean;
  onOpenAddActivity: () => void;
  onOpenAddAward: () => void;
  onDeleteActivity?: (id: string) => void;
  onDeleteAward?: (id: string) => void;
}

export const ProfileBuilderView: React.FC<ProfileBuilderViewProps> = ({
  userProfile,
  onUpdateProfile,
  onRunAnalysis,
  isAnalyzing,
  hasUnsavedChanges,
  onOpenAddActivity,
  onOpenAddAward,
  onDeleteActivity,
  onDeleteAward
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFieldChange = (field: keyof UserProfile, value: any) => {
    onUpdateProfile({ [field]: value });
  };

  const readiness = [
    { label: 'GPA', done: Boolean(userProfile.unweightedGpa), required: true },
    { label: 'Intended major', done: Boolean(userProfile.intendedMajor), required: true },
    { label: 'Graduation year', done: Boolean(userProfile.graduationYear), required: true },
    { label: 'Test score', done: Boolean(userProfile.satScore || userProfile.ieltsScore), required: false },
    { label: `Activities (${userProfile.activities.length})`, done: userProfile.activities.length > 0, required: false },
    { label: `Honors (${userProfile.awards.length})`, done: userProfile.awards.length > 0, required: false },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-8 py-8 md:py-14 space-y-8 text-[var(--c-ink)]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 glass-modal text-white font-semibold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border border-white/20 animate-fade-up text-[13px]">
          <span className="material-symbols-outlined text-[18px] text-emerald-400">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        image={studyingImg}
        imagePosition="50% 25%"
        title="Build Your Profile"
        description="Detail your academic journey and extracurricular impact to generate tailored admissions insights and university admission rates."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-10 lg:gap-14 items-start">
        <div className="min-w-0">
          <section className="profile-fields border-t border-[var(--c-line-strong)] py-8 space-y-5">
            <h2 className="title-card text-[26px] text-white">Academic Snapshot</h2>

          {/* Row 1: GPA (Unweighted) & IELTS Score */}
          <div className="grid grid-cols-2 items-end gap-3 sm:gap-3.5">
            <div>
              <label className="flex items-center justify-between gap-1 text-[12.5px] font-semibold text-slate-300 mb-1.5">
                <span>GPA<span className="hidden sm:inline"> (Unweighted)</span></span>
                <select
                  aria-label="GPA scale"
                  value={userProfile.gpaScale || '4.0'}
                  onChange={(e) => handleFieldChange('gpaScale', e.target.value)}
                  className="bg-[var(--c-surface)] border border-white/10 rounded-lg px-1.5 py-0.5 text-[12.5px] text-slate-200 cursor-pointer"
                >
                  <option value="4.0">/ 4.0</option>
                  <option value="5.0">/ 5.0</option>
                </select>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={userProfile.gpaScale === '5.0' ? 5 : 4}
                value={userProfile.unweightedGpa || ''}
                onChange={(e) => handleFieldChange('unweightedGpa', parseFloat(e.target.value) || 0)}
                placeholder="3.85"
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5">
                IELTS Score
              </label>
              <input
                type="text"
                value={userProfile.ieltsScore || ''}
                onChange={(e) => handleFieldChange('ieltsScore', e.target.value)}
                placeholder="7.5"
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Row 2: SAT Score & AP/IB/Honors Classes */}
          <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5">
                SAT Score
              </label>
              <input
                type="number"
                step="10"
                min="400"
                max="1600"
                value={userProfile.satScore || ''}
                onChange={(e) => handleFieldChange('satScore', parseInt(e.target.value, 10) || 0)}
                placeholder="1520"
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5">
                AP/IB/Honors Classes
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={userProfile.apIbHonorsCount ?? 10}
                onChange={(e) => handleFieldChange('apIbHonorsCount', parseInt(e.target.value, 10) || 0)}
                placeholder="10"
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Row 3: Preferred Country */}
          <div>
            <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <span>Preferred Country</span>
            </label>
            <select
              value={userProfile.preferredCountry || 'United States (US)'}
              onChange={(e) => handleFieldChange('preferredCountry', e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
            >
              <option value="United States (US)">United States (US)</option>
              <option value="United Kingdom (UK)">United Kingdom (UK)</option>
              <option value="Canada (CA)">Canada (CA)</option>
              <option value="South Korea">South Korea</option>
              <option value="Germany">Germany</option>
              <option value="China">China</option>
              <option value="Australia / NZ">Australia / NZ</option>
              <option value="Europe / Singapore">Europe / Singapore</option>
            </select>
          </div>

          {/* Row 4: Annual Budget for College */}
          <div>
            <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <span>Annual Budget for College</span>
            </label>
            <select
              value={userProfile.budgetPerYear || ''}
              onChange={(e) => handleFieldChange('budgetPerYear', e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
            >
              <option value="" disabled>Select your budget</option>
              <option value="Full Need / $0 - $10,000 / year">Full Need / $0 - $10,000 / year</option>
              <option value="$10,000 - $25,000 / year">$10,000 - $25,000 / year</option>
              <option value="$25,000 - $45,000 / year">$25,000 - $45,000 / year</option>
              <option value="$45,000 - $65,000 / year">$45,000 - $65,000 / year</option>
              <option value="$65,000+ / Full Pay">$65,000+ / Full Pay</option>
            </select>
          </div>

          {/* Row 5: Intended Major & Graduation Year */}
          <div className="grid grid-cols-[1.5fr_1fr] sm:grid-cols-2 gap-3 sm:gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5">
                Intended Major
              </label>
              <select
                value={userProfile.intendedMajor}
                onChange={(e) => handleFieldChange('intendedMajor', e.target.value)}
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
              >
                <option value="" disabled>Select your major</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Robotics & AI Engineering">Robotics &amp; AI Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Biomedical Engineering">Biomedical Engineering</option>
                <option value="Data Science & Mathematics">Data Science &amp; Mathematics</option>
                <option value="Economics & Finance">Economics &amp; Finance</option>
                <option value="Pre-Med / Biology">Pre-Med / Biology</option>
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-slate-300 mb-1.5">
                Graduation Year
              </label>
              <input
                type="text"
                value={userProfile.graduationYear}
                onChange={(e) => handleFieldChange('graduationYear', e.target.value)}
                placeholder="2026"
                className="w-full bg-[var(--c-surface)] border border-white/10 rounded-xl px-3 py-2 text-[13px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>
          </section>

          <section className="border-t border-[var(--c-line-strong)] py-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="title-card text-[26px] text-white">Activities</h2>
              <button onClick={onOpenAddActivity} className="glass-btn-secondary px-4 py-2 text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                Add Activity
              </button>
            </div>

            {/* Activities List */}
            <div className="space-y-3">
              {userProfile.activities.length === 0 ? (
                <p className="text-[13px] text-slate-400 italic text-center py-4">
                  No activities added yet. Click &quot;+ Add Activity&quot; to build your portfolio.
                </p>
              ) : (
                userProfile.activities.map((act) => {
                  return (
                    <div
                      key={act.id}
                      className="py-4 border-b border-[var(--c-line)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-[14px] font-bold text-white">
                            {act.title}
                          </h4>
                          <p className="text-[13px] text-slate-300 mt-0.5">
                            {act.role}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-0.5 rounded text-[12px] font-medium bg-white/10 text-slate-300 border border-white/10">
                            {act.category || 'Extracurricular'}
                          </span>
                          {onDeleteActivity && (
                            <button
                              onClick={() => onDeleteActivity(act.id)}
                              className="text-slate-500 hover:text-rose-400 p-2.5 -m-1.5 md:p-1 md:m-0 transition-colors cursor-pointer"
                              title="Delete activity"
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-2.5 text-[12.5px]">
                        <span className="text-slate-400 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] text-slate-400">schedule</span>
                          {act.hoursPerWeek} hrs/wk
                        </span>
                        {act.isLeadership && (
                          <span className="text-indigo-400 font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px] text-indigo-400" style={{ fontVariationSettings: "'FILL' 1" }}>
                              star
                            </span>
                            Leadership
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="border-t border-[var(--c-line-strong)] py-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="title-card text-[26px] text-white">Awards &amp; Honors</h2>
              <button onClick={onOpenAddAward} className="glass-btn-secondary px-4 py-2 text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                Add Award
              </button>
            </div>

            {/* Awards List */}
            <div className="space-y-2.5">
              {userProfile.awards.length === 0 ? (
                <p className="text-[13px] text-slate-400 italic text-center py-3">
                  No honors or recognitions added yet.
                </p>
              ) : (
                userProfile.awards.map((award) => {
                  const isNational =
                    award.level?.toLowerCase() === 'national' ||
                    award.level?.toLowerCase() === 'international';

                  return (
                    <div
                      key={award.id}
                      className="p-3 rounded-xl bg-[var(--c-surface)] border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-3"
                    >
                      <span className="font-semibold text-white text-[13px]">
                        {award.title}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[12px] font-bold ${
                            isNational
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                              : 'bg-indigo-950/80 text-indigo-300 border border-indigo-800/40'
                          }`}
                        >
                          {award.level}
                        </span>
                        {onDeleteAward && (
                          <button
                            onClick={() => onDeleteAward(award.id)}
                            className="text-slate-500 hover:text-rose-400 p-2.5 -m-1.5 md:p-1 md:m-0 transition-colors cursor-pointer"
                            title="Delete award"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 rounded-[1.5rem] bg-[var(--c-surface)] border border-[var(--c-line)] p-6 flex flex-col gap-5">
          <h2 className="title-card text-[22px] text-white">Ready to analyze?</h2>
          <ul className="flex flex-col gap-3">
            {readiness.map((item) => (
              <li key={item.label} className="flex items-center gap-3 text-[14px]">
                <span
                  className={`material-symbols-outlined text-[20px] ${item.done ? 'text-[var(--c-accent)]' : 'text-slate-600'}`}
                  aria-hidden="true"
                >
                  {item.done ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span className={item.done ? 'text-white' : 'text-slate-400'}>{item.label}</span>
                <span className="sr-only">{item.done ? 'added' : 'missing'}</span>
                {item.required && !item.done && <span className="ml-auto text-[12px] text-slate-400">Required</span>}
              </li>
            ))}
          </ul>
          {hasUnsavedChanges && <p className="text-[13px] text-slate-300">You have changes that are not analyzed yet.</p>}
          {onRunAnalysis && (
            <button
              id="btn-analyze-full-profile"
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="glass-btn-primary font-semibold text-[15px] py-3.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing && <span className="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">progress_activity</span>}
              {isAnalyzing ? 'Evaluating Profile...' : 'Analyze Full Profile'}
            </button>
          )}
        </aside>
      </div>

      {/* Full Width AI University Recommendations & Estimated Admission Rates */}
      <AICollegeRecommendationsCard
        userProfile={userProfile}
        onUpdateProfile={onUpdateProfile}
        onShowToast={showToast}
      />
    </div>
  );
};
