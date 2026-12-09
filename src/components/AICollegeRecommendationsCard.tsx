import { getStoredAuthUser } from '../lib/supabaseClient';
import { getDirectoryCategory, filterUniversitiesByRate } from '../utils/universityDirectory';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { motion } from 'motion/react';
import { 
  UserProfile, 
  RecommendedCollege, 
  CollegeRecommendationsResult, 
  CollegeTarget,
  CollegeCategory 
} from '../types';
import { getApiHeaders } from '../utils/apiClient';
import { campusPhotoFor } from '../data/campusPhotos';
import { shortUniversityName } from '../utils/universityShortName';
import { calculateEstimatedRange, generateIntelligentCollegeRecommendations } from '../../services/scoring';

interface AICollegeRecommendationsCardProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onShowToast?: (msg: string) => void;
}

export const AICollegeRecommendationsCard: React.FC<AICollegeRecommendationsCardProps> = ({
  userProfile,
  onUpdateProfile,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'reach' | 'target' | 'safety'>('all');
  const [selectedCollegeForDetail, setSelectedCollegeForDetail] = useState<RecommendedCollege | null>(null);

  const effectiveRegion = userProfile.preferredCountry || 'United States';
  const effectiveMajor = userProfile.intendedMajor || 'Computer Science';

  // Generate unique profile fingerprint to detect changes.
  // Include all relevant profile content and the account to avoid stale or cross-account results.
  const profileKey = JSON.stringify({ userId: getStoredAuthUser()?.id || 'demo', ...userProfile, targetColleges: undefined, analysisHistory: undefined, lastAnalyzedDate: undefined });

  const [recommendations, setRecommendations] = useState<CollegeRecommendationsResult | null>(() => {
    try {
      const cached = sessionStorage.getItem(`caliber_rec_${profileKey}`);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      // ignore
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [lastFetchedKey, setLastFetchedKey] = useState<string>(() => {
    return recommendations ? profileKey : '';
  });

  const fetchRecommendations = useCallback(async (isManualTrigger = false) => {
    setIsLoading(true);
    const regionToSend = userProfile.preferredCountry || 'United States';
    const majorToSend = userProfile.intendedMajor || 'Computer Science';

    const modifiedProfile = {
      ...userProfile,
      preferredCountry: regionToSend,
      intendedMajor: majorToSend
    };

    const currentKey = JSON.stringify({ userId: getStoredAuthUser()?.id || 'demo', ...userProfile, targetColleges: undefined, analysisHistory: undefined, lastAnalyzedDate: undefined });

    try {
      const res = await fetch('/api/recommend-colleges', {
        method: 'POST',
        headers: await getApiHeaders(),
        body: JSON.stringify({ 
          profile: modifiedProfile,
          filterRegion: regionToSend
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      if (data && data.data) {
        setRecommendations(data.data);
        setLastFetchedKey(currentKey);
        try {
          sessionStorage.setItem(`caliber_rec_${currentKey}`, JSON.stringify(data.data));
        } catch (e) {
          // ignore
        }
        if (isManualTrigger) {
          onShowToast?.(`Generated ${data.data.reachRecommendations?.length + data.data.targetRecommendations?.length + data.data.safetyRecommendations?.length} personalized university matches!`);
        }
      }
    } catch (err) {
      console.warn('[AI Recommendations] API unavailable, using local engine for', regionToSend, err);
      const fallbackData = generateIntelligentCollegeRecommendations(
        { ...userProfile, preferredCountry: regionToSend, intendedMajor: majorToSend },
        undefined,
        regionToSend
      );

      setRecommendations(fallbackData);
      setLastFetchedKey(currentKey);
    } finally {
      setIsLoading(false);
    }
  }, [userProfile, onShowToast]);

  // Initial load and profile-change auto refetch
  useEffect(() => {
    if (!recommendations && !isLoading) {
      fetchRecommendations(false);
    } else if (profileKey !== lastFetchedKey && !isLoading && lastFetchedKey !== '') {
      // Auto refresh when key changes
      fetchRecommendations(false);
    }
  }, [profileKey, lastFetchedKey, recommendations, isLoading, fetchRecommendations]);

  // Check if school is already in user's targetColleges
  const isSchoolAdded = (schoolName: string): boolean => {
    return (userProfile.targetColleges || []).some(
      (c) => c.name.toLowerCase().trim() === schoolName.toLowerCase().trim()
    );
  };

  // Add recommended school to user's main college list
  const handleAddSchool = (rec: RecommendedCollege) => {
    if (isSchoolAdded(rec.name)) {
      onShowToast?.(`${rec.name} is already in your college portfolio.`);
      return;
    }

    const fitSummary = rec.profileFit?.satPercentilePosition
      ? `SAT: ${rec.profileFit.satPercentilePosition}`
      : (rec.profileFit?.gpaComparison || 'Holistic Profile Fit');
    const weighedFactors = rec.profileFit?.topWeightedFactors?.length
      ? rec.profileFit.topWeightedFactors.join(', ')
      : rec.keyFactor;

    const newTarget: CollegeTarget = {
      id: `col-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: rec.name,
      category: rec.category,
      acceptanceRate: rec.baselineAcceptanceRate,
      baselineAcceptanceRate: rec.baselineAcceptanceRate,
      profileFit: rec.profileFit,
      estimatedRange: rec.estimatedRange ?? calculateEstimatedRange(userProfile, rec),
      location: rec.location,
      deadline: rec.deadline,
      round: rec.round,
      status: 'not_started',
      notes: `Profile Fit: ${fitSummary} | This school weighs: ${weighedFactors}`,
      checklist: [
        { id: `chk-1-${Date.now()}`, label: 'Main Application & Portal Profile', completed: false },
        { id: `chk-2-${Date.now()}`, label: 'Institutional Supplemental Essays', completed: false },
        { id: `chk-3-${Date.now()}`, label: 'Letters of Recommendation', completed: false },
        { id: `chk-4-${Date.now()}`, label: 'Transcripts & Test Scores', completed: false },
        { id: `chk-5-${Date.now()}`, label: 'Financial Aid (FAFSA / CSS / Scholarships)', completed: false }
      ]
    };

    onUpdateProfile({
      targetColleges: [...(userProfile.targetColleges || []), newTarget]
    });

    onShowToast?.(`Added ${rec.name} to your ${rec.category.toUpperCase()} universities!`);
  };

  const normalizedRecommendations = useMemo(() => [
    ...(recommendations?.reachRecommendations || []),
    ...(recommendations?.targetRecommendations || []),
    ...(recommendations?.safetyRecommendations || [])
  ].map((rec) => ({
    ...rec,
    acceptanceRate: rec.baselineAcceptanceRate,
    category: getDirectoryCategory({ acceptanceRate: rec.baselineAcceptanceRate, category: rec.category })
  })), [recommendations]);
  const reaches = filterUniversitiesByRate(normalizedRecommendations, 'reach');
  const targets = filterUniversitiesByRate(normalizedRecommendations, 'target');
  const safeties = filterUniversitiesByRate(normalizedRecommendations, 'safety');
  const rawDisplayList = filterUniversitiesByRate(normalizedRecommendations, activeTab);

  const isStale = lastFetchedKey !== '' && lastFetchedKey !== profileKey;

  return (
    <section className="glass-card rounded-xl p-5 md:p-6 border border-indigo-500/30 bg-[var(--c-surface)] space-y-6">
      {/* Top Header & Overview */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded text-[12px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">psychology</span>
              AI Admissions Matchmaker
            </span>
            {recommendations?.academicCompetitivenessTier && (
              <span className="text-[12.5px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-md border border-emerald-500/30 hidden md:flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {recommendations.academicCompetitivenessTier}
              </span>
            )}
          </div>
          <h3 className="text-[20px] md:text-[22px] font-extrabold text-white tracking-tight flex items-center gap-2">
            <span className="hidden md:inline-flex">
              <span className="material-symbols-outlined text-indigo-400 text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                straighten
              </span>
            </span>
            <span className="md:hidden">Recommended Universities</span>
            <span className="hidden md:inline">Personalized University Recommendations &amp; Admit Odds</span>
          </h3>
          <p className="hidden md:block text-[13px] text-slate-300">
            Intelligent recommendations factoring in your GPA ({userProfile.unweightedGpa || 'N/A'}), SAT ({userProfile.satScore || 'N/A'}), IELTS ({userProfile.ieltsScore || 'N/A'}), Budget ({userProfile.budgetPerYear || 'Flexible'}), and Extracurricular Spike.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {isStale && (
            <span className="text-[12.5px] text-amber-300 font-semibold flex items-center gap-1 bg-white/[0.03] px-2.5 py-1 rounded-lg border border-[var(--c-line-strong)] animate-pulse">
              <span className="material-symbols-outlined text-[14px]">update</span>
              Profile Criteria Changed
            </span>
          )}
          <button
            onClick={() => fetchRecommendations(true)}
            disabled={isLoading}
            className={`px-4 py-2.5 rounded-xl text-[13px] font-bold flex items-center gap-2 cursor-pointer transition-all ${
              isStale
                ? 'bg-amber-500 text-white hover:brightness-110'
                : 'glass-btn-primary hover:border-indigo-400/50'
            } disabled:opacity-50`}
          >
            <span className={`material-symbols-outlined text-[17px] ${isLoading ? 'animate-spin' : ''}`}>
              {isLoading ? 'sync' : 'auto_mode'}
            </span>
            <span>{isLoading ? 'Calculating Match Odds...' : 'Recalculate AI Rates'}</span>
          </button>
        </div>
      </div>

      {/* Summary Narrative Banner */}
      {recommendations?.summary && (
        <div className="p-4 rounded-xl bg-[var(--c-surface)] border border-indigo-500/25 text-[13px] text-slate-200 hidden md:flex items-start gap-3">
          <div className="hidden md:flex w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-indigo-300 text-[18px]">insights</span>
          </div>
          <div className="flex-1 space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              Admissions Portfolio Diagnosis
              <span className="hidden md:inline text-[12.5px] font-normal text-indigo-300">
                (Destination: {effectiveRegion} • Major: {effectiveMajor})
              </span>
            </div>
            <p className="leading-relaxed text-slate-300 line-clamp-4 md:line-clamp-none">{recommendations.summary}</p>
          </div>
        </div>
      )}

      {/* Tier Category Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div className="grid grid-cols-4 w-full sm:w-auto md:flex items-center gap-1 md:gap-1.5 bg-white/[0.04] p-1 md:p-1.5 rounded-xl border border-white/10 flex-wrap">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-1 md:px-3.5 py-2.5 md:py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span><span className="md:hidden">All</span><span className="hidden md:inline">All Matches</span></span>
            <span className="hidden md:inline px-1.5 py-0.2 rounded text-[12px] bg-white/20">
              {reaches.length + targets.length + safeties.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reach')}
            className={`px-1 md:px-3.5 py-2.5 md:py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'reach'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-rose-300/80 hover:text-white'
            }`}
          >
            <span>Reach</span>
            <span className="hidden md:inline px-1.5 py-0.2 rounded text-[12px] bg-rose-950/60 border border-rose-500/30">
              {reaches.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('target')}
            className={`px-1 md:px-3.5 py-2.5 md:py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'target'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-indigo-300/80 hover:text-white'
            }`}
          >
            <span>Target</span>
            <span className="hidden md:inline px-1.5 py-0.2 rounded text-[12px] bg-indigo-950/60 border border-indigo-500/30">
              {targets.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`px-1 md:px-3.5 py-2.5 md:py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'safety'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-emerald-300/80 hover:text-white'
            }`}
          >
            <span>Safety</span>
            <span className="hidden md:inline px-1.5 py-0.2 rounded text-[12px] bg-emerald-950/60 border border-emerald-500/30">
              {safeties.length}
            </span>
          </button>
        </div>

        <div className="text-[13px] text-slate-400 hidden md:flex items-center gap-1.5">
          <span className="material-symbols-outlined text-amber-400 text-[16px]">verified</span>
          <span>Dual calculated rates (Official Admit Rate vs. Estimated Chance)</span>
        </div>
      </div>

      {/* Grid of Recommended Universities */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3 glass-panel rounded-xl border border-white/10">
          <div className="w-10 h-10 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h4 className="text-[15px] font-bold text-white">Generating AI Admissions Intelligence...</h4>
          <p className="text-[13px] text-slate-400 max-w-md mx-auto">
            Matching global admissions standards in {effectiveRegion} with your unweighted GPA, test scores, and extracurricular impact.
          </p>
        </div>
      ) : rawDisplayList.length === 0 ? (
        <div className="py-12 text-center space-y-3 glass-panel rounded-xl border border-white/10">
          <span className="material-symbols-outlined text-slate-500 text-[36px]">school</span>
          <h4 className="text-[15px] font-bold text-white">No recommended universities available</h4>
          <p className="text-[13px] text-slate-400">
            Click &quot;Recalculate AI Rates&quot; to generate recommendations tailored to your profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-4">
          {rawDisplayList.map((rec) => {
            const isAdded = isSchoolAdded(rec.name);
            const isReach = rec.category === 'reach';
            const isTarget = rec.category === 'target';
            const isSafety = rec.category === 'safety';
            const effectiveRange = rec.estimatedRange !== undefined && rec.estimatedRange !== null
              ? rec.estimatedRange
              : calculateEstimatedRange(userProfile, rec, rec.profileFit);
            const midpointChance = effectiveRange
              ? Math.round((effectiveRange.low + effectiveRange.high) / 2)
              : null;
            const hasSatAndGpa = userProfile.satScore && parseFloat(userProfile.satScore) > 0
              && userProfile.unweightedGpa && parseFloat(userProfile.unweightedGpa) > 0;

            const tierBadge = isReach
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              : isTarget
              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

            const cardBorder = isReach
              ? 'hover:border-rose-500/50'
              : isTarget
              ? 'hover:border-indigo-500/50'
              : 'hover:border-emerald-500/50';

            const photo = campusPhotoFor(rec.name);
            const photoFallback = isReach
              ? 'from-rose-900/50 to-[#0e1433]'
              : isTarget
              ? 'from-indigo-900/60 to-[#0e1433]'
              : 'from-emerald-900/50 to-[#0e1433]';

            return (
              <div
                key={rec.id || rec.name}
                onClick={() => { if (!window.matchMedia('(min-width: 768px)').matches) setSelectedCollegeForDetail(rec); }}
                className={`rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-all flex flex-col overflow-hidden cursor-pointer md:cursor-auto group ${cardBorder}`}
              >
                {/* Campus photo with the tier on it */}
                <div className="relative h-32 md:h-36 shrink-0 overflow-hidden bg-[var(--c-surface-2)]">
                  {photo ? (
                    <img src={photo.src} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${photoFallback}`}>
                      <span className="material-symbols-outlined text-[40px] text-white/25" aria-hidden="true">account_balance</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070b1f]/95 via-[#070b1f]/25 to-transparent" />
                  <span className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[11.5px] md:text-[12px] font-semibold border backdrop-blur-sm bg-[#070b1f]/80 ${tierBadge}`}>
                    {rec.category}
                  </span>
                  <h4
                    title={rec.name}
                    className="md:hidden absolute inset-x-2.5 bottom-2 text-[15px] font-extrabold text-white leading-tight line-clamp-2 drop-shadow"
                  >
                    {shortUniversityName(rec.name)}
                  </h4>
                </div>

                <div className="flex-1 flex flex-col gap-2.5 md:gap-3 p-3 md:p-4">
                  <div className="hidden md:block min-w-0">
                    <h4 className="text-[15.5px] font-extrabold text-white leading-snug group-hover:text-indigo-300 transition-colors">
                      {rec.name}
                    </h4>
                    {rec.location && (
                      <p className="text-[12.5px] text-slate-400 hidden md:flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-[13px] text-slate-500">location_on</span>
                        {rec.location}
                      </p>
                    )}
                  </div>

                  {/* Official admit rate next to the student's own estimated chance */}
                  <div className="grid grid-cols-2 divide-x divide-white/10 md:rounded-xl md:bg-[var(--c-surface)]/80 md:border border-white/10">
                    <div className="pr-2 md:p-3 min-w-0">
                      <span className="text-[11.5px] md:text-[12px] text-slate-400 font-semibold block mb-1">
                        <span className="md:hidden">Admit</span>
                        <span className="hidden md:inline">General Admit Rate</span>
                      </span>
                      <span className="text-[19px] md:text-[20px] font-bold text-slate-200 leading-none font-mono tabular-nums tracking-tight">
                        {rec.baselineAcceptanceRate}
                      </span>
                    </div>
                    <div className="pl-3 md:p-3 min-w-0">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="hidden md:block h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse shrink-0" style={{ animationDuration: '0.9s' }}></span>
                        <span className="text-[11.5px] md:text-[12px] text-indigo-300 font-bold">
                          <span className="md:hidden">Your odds</span>
                          <span className="hidden md:inline">Your Est. Rate</span>
                        </span>
                      </div>
                      {effectiveRange && midpointChance !== null ? (
                        <span className="text-[19px] md:text-[20px] font-extrabold text-indigo-300 leading-none font-mono tabular-nums tracking-tight">
                          {midpointChance}%
                        </span>
                      ) : (
                        <span className="text-[12px] text-slate-400 italic leading-tight block">
                          {hasSatAndGpa ? 'No data' : 'Add SAT & GPA'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Longer explanation: desktop only, phones get it in the detail popup */}
                  <div className="hidden md:block space-y-1">
                    <span className="block text-[12px] font-bold text-slate-400">Why It Fits Your Profile:</span>
                    <p className="text-[13px] text-slate-300 leading-relaxed line-clamp-3">{rec.whyFit}</p>
                  </div>

                  <div className="hidden md:flex text-[12.5px] text-amber-200/90 bg-white/[0.03] p-2.5 rounded-xl border border-[var(--c-line-strong)] items-start gap-2">
                    <span className="material-symbols-outlined text-[15px] text-amber-400 shrink-0 mt-0.5">key</span>
                    <span className="leading-snug">
                      <strong className="text-amber-300">Admissions Edge:</strong> {rec.keyFactor}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto md:pt-3 md:border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="text-[12.5px] text-slate-400 truncate hidden md:flex items-center gap-1 min-w-0">
                      <span className="material-symbols-outlined text-[13px] text-indigo-400">event</span>
                      <span>{rec.round} ({rec.deadline})</span>
                    </div>

                    <div className="flex items-center gap-1.5 w-full md:w-auto md:shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedCollegeForDetail(rec); }}
                        className="hidden md:block p-1.5 rounded-lg glass-btn-secondary text-slate-300 hover:text-white cursor-pointer"
                        title="View Details"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </button>

                      <button
                        onClick={(e) => { e.stopPropagation(); handleAddSchool(rec); }}
                        disabled={isAdded}
                        className={`md:hidden flex-1 justify-center py-2 rounded-lg text-[13px] font-bold flex items-center gap-1 transition-colors cursor-pointer border ${
                          isAdded
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 cursor-default'
                            : 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30 hover:bg-indigo-500/25'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{isAdded ? 'check' : 'add'}</span>
                        {isAdded ? 'Added' : 'Add'}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleAddSchool(rec); }}
                        disabled={isAdded}
                        className={`hidden md:flex px-3 py-1.5 rounded-lg text-[12.5px] font-bold items-center gap-1 transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default font-semibold'
                            : 'glass-btn-primary hover:bg-indigo-600 text-white'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{isAdded ? 'check_circle' : 'add'}</span>
                        <span>{isAdded ? 'In Portfolio' : 'Add to List'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Strategic Strategy Tips */}
      {recommendations?.strategyNotes && recommendations.strategyNotes.length > 0 && (
        <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/25 space-y-2">
          <div className="flex items-center gap-2 text-[13px] font-bold text-indigo-300 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[17px]">tips_and_updates</span>
            Global Admissions Counselor Strategy
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13px] text-slate-300">
            {recommendations.strategyNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
                <span className="text-indigo-400 font-bold">•</span>
                <span className="leading-relaxed">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Detailed Modal for Recommended College */}
      {selectedCollegeForDetail && ReactDOM.createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--c-scrim)] backdrop-blur-md animate-fade-in">
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0 }}
            className="bg-[var(--c-surface)] border border-indigo-500/40 rounded-xl max-w-xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 md:p-6 space-y-5 relative">
            <button
              onClick={() => setSelectedCollegeForDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded text-[12px] font-semibold border ${
                  selectedCollegeForDetail.category === 'reach' 
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' 
                    : selectedCollegeForDetail.category === 'target'
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                }`}>
                  {selectedCollegeForDetail.category} Tier
                </span>
                <span className="text-[13px] text-slate-400">{selectedCollegeForDetail.location}</span>
              </div>
              <h3 className="text-[22px] font-extrabold text-white">{selectedCollegeForDetail.name}</h3>
            </div>

            {(() => {
              const modalEstimatedRange = selectedCollegeForDetail.estimatedRange !== undefined && selectedCollegeForDetail.estimatedRange !== null
                ? selectedCollegeForDetail.estimatedRange
                : calculateEstimatedRange(userProfile, selectedCollegeForDetail, selectedCollegeForDetail.profileFit);
              const modalMidpoint = modalEstimatedRange
                ? Math.round((modalEstimatedRange.low + modalEstimatedRange.high) / 2)
                : null;
              const modalHasSatAndGpa = userProfile.satScore && parseFloat(userProfile.satScore) > 0
                && userProfile.unweightedGpa && parseFloat(userProfile.unweightedGpa) > 0;
              return (
                <div className="grid grid-cols-2 gap-3 bg-white/[0.03] p-3 rounded-xl border border-white/10">
                  <div>
                    <span className="text-[12.5px] text-slate-400 block font-semibold">Official Acceptance Rate</span>
                    <span className="text-[18px] font-bold text-white font-mono tabular-nums tracking-tight">{selectedCollegeForDetail.baselineAcceptanceRate}</span>
                  </div>
                  <div className="border-l border-white/10 pl-3">
                    <div className="flex items-center gap-1">
                      <span className="text-[12.5px] text-indigo-300 block font-bold">Estimated Chance</span>
                      <span
                        className="material-symbols-outlined text-[13px] text-indigo-400 cursor-help"
                        title="An estimate based on your percentile position relative to this school's admitted-class data. Shows ~ when full CDS data isn't available and the estimate is based on acceptance rate alone. Not a guaranteed outcome."
                      >
                        info
                      </span>
                    </div>
                    {modalEstimatedRange && modalMidpoint !== null ? (
                      <div>
                        <span className="text-[18px] font-black text-indigo-300 leading-none font-mono tabular-nums tracking-tight">
                          {modalMidpoint}%
                        </span>
                        <span className="text-[12.5px] text-indigo-300/80 block font-medium mt-0.5">
                          Range: {modalEstimatedRange.low}–{modalEstimatedRange.high}%
                          {modalEstimatedRange.approximate && (
                            <span className="text-slate-400 italic ml-1">(est.)</span>
                          )}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[12.5px] text-slate-400 italic block mt-0.5">
                        {modalHasSatAndGpa
                          ? 'School CDS data unavailable for estimate'
                          : 'Add SAT & GPA in Profile Builder'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}

            {selectedCollegeForDetail.profileFit && (
              <div className="bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20 space-y-1.5 text-[13px]">
                <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span>Data-Backed Profile Comparison</span>
                </div>
                {selectedCollegeForDetail.profileFit.satPercentilePosition && (
                  <div className="text-slate-300">
                    <strong className="text-white">SAT Percentile:</strong> {selectedCollegeForDetail.profileFit.satPercentilePosition} of admitted class
                  </div>
                )}
                {selectedCollegeForDetail.profileFit.gpaComparison && (
                  <div className="text-slate-300">
                    <strong className="text-white">GPA Comparison:</strong> {selectedCollegeForDetail.profileFit.gpaComparison}
                  </div>
                )}
                {selectedCollegeForDetail.profileFit.activityStrengthScore !== undefined && selectedCollegeForDetail.profileFit.activityStrengthScore > 0 && (
                  <div className="text-slate-300">
                    <strong className="text-white">Activity strength:</strong> {selectedCollegeForDetail.profileFit.activityStrengthScore}/100
                  </div>
                )}
                {selectedCollegeForDetail.profileFit.honorsStrengthScore !== undefined && selectedCollegeForDetail.profileFit.honorsStrengthScore > 0 && (
                  <div className="text-slate-300">
                    <strong className="text-white">Honors strength:</strong> {selectedCollegeForDetail.profileFit.honorsStrengthScore}/100
                  </div>
                )}
                <div className="text-slate-300">
                  <strong className="text-white">This school weighs:</strong>{' '}
                  {selectedCollegeForDetail.profileFit.topWeightedFactors?.length > 0
                    ? selectedCollegeForDetail.profileFit.topWeightedFactors.join(', ')
                    : selectedCollegeForDetail.keyFactor}
                </div>
              </div>
            )}

            <div className="space-y-3 text-[13px]">
              <div>
                <h5 className="font-bold text-white mb-1">Academic &amp; Program Fit</h5>
                <p className="text-slate-300 leading-relaxed">{selectedCollegeForDetail.whyFit}</p>
              </div>

              <div className="bg-white/[0.03] p-3 rounded-xl border border-[var(--c-line-strong)] space-y-1">
                <h5 className="font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">key</span>
                  Decisive Admissions Factor
                </h5>
                <p className="text-slate-200 leading-relaxed">{selectedCollegeForDetail.keyFactor}</p>
              </div>

              <div className="flex items-center justify-between text-[13px] text-slate-300 pt-2 border-t border-white/10">
                <span>Application Cycle: <strong>{selectedCollegeForDetail.round}</strong></span>
                <span>Deadline: <strong>{selectedCollegeForDetail.deadline}</strong></span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setSelectedCollegeForDetail(null)}
                className="px-4 py-2 rounded-xl glass-btn-secondary text-[13px] font-bold cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={() => {
                  handleAddSchool(selectedCollegeForDetail);
                  setSelectedCollegeForDetail(null);
                }}
                disabled={isSchoolAdded(selectedCollegeForDetail.name)}
                className="px-4 py-2 rounded-xl glass-btn-primary text-[13px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isSchoolAdded(selectedCollegeForDetail.name) ? 'check' : 'add'}
                </span>
                <span>{isSchoolAdded(selectedCollegeForDetail.name) ? 'Already Added' : 'Add to My Colleges'}</span>
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </section>
  );
};
