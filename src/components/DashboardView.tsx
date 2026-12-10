import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveScreen, AdmissionsAnalysis, UserProfile } from '../types';
import { TargetCollegesSummaryWidget } from './TargetCollegesSummaryWidget';
import { CollegeApplicationTimeline } from './CollegeApplicationTimeline';
import { ExportPDFModal } from './ExportPDFModal';
import { PDFPreviewModal } from './PDFPreviewModal';
import { PhotoBanner } from './ui/PhotoBanner';
import { campusPhotoFor } from '../data/campusPhotos';
import studyingImg from '../assets/scenes/studying.jpg';
import { CaliperScale } from './CaliperScale';
import { ScoreStage } from './dashboard/ScoreStage';
import { ScoreEvaluationBadge } from './ScoreEvaluationBadge';
import { exportProfileToPDF } from '../utils/exportProfilePDF';

import { EssayNudge } from './EssayPromo';

interface DashboardViewProps {
  userProfile: UserProfile;
  analysis: AdmissionsAnalysis;
  onNavigate: (screen: ActiveScreen) => void;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
  onOpenContextNotes: () => void;
  onOpenReviewDrafts: () => void;
  onReanalyze: () => void;
  isAnalyzing: boolean;
  hasUnsavedChanges: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  analysis,
  onNavigate,
  onUpdateProfile,
  onOpenContextNotes,
  onOpenReviewDrafts,
  onReanalyze,
  isAnalyzing,
  hasUnsavedChanges
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCompletenessDetails, setShowCompletenessDetails] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isExportingDirectly, setIsExportingDirectly] = useState(false);
  const [isDossierDropdownOpen, setIsDossierDropdownOpen] = useState(false);
  const dossierDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dossierDropdownRef.current &&
        !dossierDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDossierDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDossierDropdownOpen(false);
      }
    };

    if (isDossierDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDossierDropdownOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleExportPDF = async () => {
    if (isExportingDirectly) return;
    setIsExportingDirectly(true);
    showToast('Compiling complete candidate PDF dossier...');
    try {
      await exportProfileToPDF(userProfile, analysis, {
        onProgress: (status) => setToastMessage(status)
      });
      showToast(`✓ Downloaded Caliber_Admissions_Portfolio_${(userProfile.name || 'Candidate').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf!`);
    } catch (err) {
      console.error('PDF Export Error:', err);
      showToast('Export failed. Please try again.');
    } finally {
      setIsExportingDirectly(false);
    }
  };

  const totalPursuits = userProfile.activities.length;
  const totalAwards = userProfile.awards.length;
  const totalTargets = userProfile.targetColleges?.length || 0;

  // Calculate Profile Completeness Breakdown
  const completenessData = useMemo(() => {
    let academicScore = 0;
    if (parseFloat(userProfile.unweightedGpa) > 0) academicScore += 8;
    if (parseInt(userProfile.satScore, 10) > 0) academicScore += 7;
    if (userProfile.ieltsScore && userProfile.ieltsScore.trim().length > 0) academicScore += 5;
    if (userProfile.intendedMajor && userProfile.intendedMajor.trim().length > 0) academicScore += 5;
    if (userProfile.graduationYear && userProfile.graduationYear.trim().length > 0) academicScore += 5; // Max 30%

    // Activities: up to 25% (5% per activity up to 5)
    const ecScore = Math.min(25, totalPursuits * 5);

    // Awards: up to 15% (7.5% per award up to 2)
    const awardsScore = Math.min(15, totalAwards * 7.5);

    // Target Colleges: up to 15% (5% per college up to 3)
    const targetScore = Math.min(15, totalTargets * 5);

    // Context & Spike Notes: up to 15%
    const notesScore = (userProfile.contextNotes && userProfile.contextNotes.trim().length > 10) ? 15 : 10;

    const total = Math.min(100, Math.round(academicScore + ecScore + awardsScore + targetScore + notesScore));

    const statusLabel = 
      total >= 90 ? 'Comprehensive & Ivy-Ready' :
      total >= 75 ? 'Strong Competitive Profile' :
      total >= 55 ? 'Developing Portfolio' : 'Initial Draft';

    const statusColor = 
      total >= 90 ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
      total >= 75 ? 'text-indigo-300 border-indigo-500/30 bg-indigo-500/10' :
      'text-amber-300 border-[var(--c-line-strong)] bg-white/[0.03]';

    return {
      total,
      statusLabel,
      statusColor,
      breakdown: [
        {
          name: 'Academic Profile',
          score: academicScore,
          max: 30,
          isComplete: academicScore >= 25,
          hint: 'GPA, SAT, IELTS, Major',
          action: () => onNavigate('builder')
        },
        {
          name: 'Extracurriculars',
          score: ecScore,
          max: 25,
          isComplete: totalPursuits >= 5,
          hint: `${totalPursuits}/5 logged`,
          action: () => onNavigate('activities')
        },
        {
          name: 'Awards & Honors',
          score: Math.round(awardsScore),
          max: 15,
          isComplete: totalAwards >= 2,
          hint: `${totalAwards}/2 recorded`,
          action: () => onNavigate('builder')
        },
        {
          name: 'Target College List',
          score: targetScore,
          max: 15,
          isComplete: totalTargets >= 3,
          hint: `${totalTargets}/3 saved`,
          action: () => onNavigate('colleges')
        },
        {
          name: 'Context & Spike Notes',
          score: notesScore,
          max: 15,
          isComplete: (userProfile.contextNotes?.length || 0) > 20,
          hint: 'Strategic narrative notes',
          action: onOpenContextNotes
        }
      ]
    };
  }, [userProfile, totalPursuits, totalAwards, totalTargets, onNavigate, onOpenContextNotes]);

  // Dynamic highest-leverage admissions move determination based on student profile state
  const highestLeverageMove = useMemo(() => {
    const reaches = userProfile.targetColleges?.filter(c => c.category === 'reach') || [];
    const safeties = userProfile.targetColleges?.filter(c => c.category === 'safety') || [];
    const totalColleges = userProfile.targetColleges?.length || 0;
    const tier1or2Activities = userProfile.activities.filter(a => a.tier === 1 || a.tier === 2);

    if (totalColleges > 0 && safeties.length === 0 && reaches.length >= 2) {
      return {
        title: 'De-Risk Portfolio: Add 2 Safety Anchors',
        impactBadge: '+25% Safety Margin',
        description: `You currently have ${reaches.length} Reach institutions but zero Safety colleges. Admissions advisors strongly advise keeping at least 2 target or safety anchors with >50% admit rates to prevent an admissions blank.`,
        actionLabel: 'Add Safety Schools',
        actionTarget: () => onNavigate('colleges'),
      };
    }

    if (userProfile.activities.length < 5) {
      return {
        title: 'Expand Common App Activities (5+ Slots)',
        impactBadge: '+15-20% Ivy/T20 Lift',
        description: `The Common App provides 10 slots for activities. With only ${userProfile.activities.length} recorded, admissions committees lack full visibility into your sustained commitments and leadership.`,
        actionLabel: 'Log Extracurriculars',
        actionTarget: () => onNavigate('activities'),
      };
    }

    if (tier1or2Activities.length === 0 && userProfile.activities.length >= 1) {
      return {
        title: 'Elevate an Activity to Tier 1 or Tier 2 Impact',
        impactBadge: 'Top 5% Differentiator',
        description: 'Your logged activities currently sit at Tier 3/4 (school/local participation). Escalate your strongest commitment to state/national recognition, independent publication, or regional founding.',
        actionLabel: 'Refine & Escalate',
        actionTarget: () => onNavigate('activities'),
      };
    }

    if (totalColleges === 0) {
      return {
        title: 'Build Initial 3-Tier University Target List',
        impactBadge: 'Calibrate Admissions Odds',
        description: 'Add your aspirational and target universities across Reach, Target, and Safety tiers so Caliber can benchmark your academic & EC profile against real admissions cohorts.',
        actionLabel: 'Explore Universities',
        actionTarget: () => onNavigate('colleges'),
      };
    }

    // Default to AI priority recommendation
    return {
      title: analysis.priorityRecommendation?.title || 'Prioritize Strategic Profile Polish',
      impactBadge: 'Highest Leverage ROI',
      description: analysis.priorityRecommendation?.description || 'Focus on closing gaps identified in your comprehensive profile analysis.',
      actionLabel: 'Review Strategy Roadmap',
      actionTarget: () => onNavigate('results'),
    };
  }, [userProfile, analysis, onNavigate]);

  // Lead with a campus the student is actually aiming at.
  const heroCollege = userProfile.targetColleges?.find((college) => campusPhotoFor(college.name));
  const heroPhoto = heroCollege && campusPhotoFor(heroCollege.name);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-8 py-8 md:py-14 flex flex-col gap-10 text-[var(--c-ink)]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 glass-modal text-white font-semibold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border border-white/20 animate-fade-up text-[13px]">
          <span className="material-symbols-outlined text-[18px] text-emerald-400">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Welcome & Header Section */}
      <section className="flex flex-col gap-8">
        <PhotoBanner
          src={heroPhoto?.src ?? studyingImg}
          position="50% 40%"
          caption={heroPhoto && `${heroPhoto.label}, on your list`}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="hidden md:block text-[16px] text-slate-300">
                {[
                  `Welcome back${userProfile.name ? `, ${userProfile.name.split(' ')[0]}` : ''}.`,
                  userProfile.graduationYear && `Class of '${userProfile.graduationYear.slice(-2)}.`,
                  userProfile.intendedMajor && `Aiming for ${userProfile.intendedMajor}.`,
                ].filter(Boolean).join(' ')}
              </p>
              <h1 className="title-card md:mt-3 text-[clamp(2.5rem,6vw,5.25rem)] text-white">{analysis.overallRating}</h1>
              <p className="hidden md:flex mt-4 text-[17px] text-slate-300 items-center gap-2 flex-wrap">
                <span>Your narrative spike is <strong className="text-white">{analysis.spikeCategory}</strong>.</span>
                <ScoreEvaluationBadge type="ai-evaluated" />
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              <button
                onClick={onReanalyze}
                disabled={isAnalyzing}
                title={hasUnsavedChanges ? "You have unsaved profile changes! Click to re-analyze with AI." : "Run AI Analysis"}
                className={`px-4 py-2.5 rounded-xl text-[13px] font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  hasUnsavedChanges
                    ? 'glass-btn-primary'
                    : 'glass-btn-primary'
                } disabled:opacity-50`}
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    isAnalyzing ? 'animate-spin' : ''
                  }`}
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isAnalyzing ? 'sync' : 'straighten'}
                </span>
                <span>{isAnalyzing ? 'Analyzing Profile...' : 'Run AI Analysis'}</span>
                {hasUnsavedChanges && !isAnalyzing && (
                  <span className="flex h-2 w-2 relative ml-0.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
                  </span>
                )}
              </button>

              {/* Consolidated Export Dossier Dropdown */}
              <div className="relative" ref={dossierDropdownRef}>
                <button
                  onClick={() => setIsDossierDropdownOpen((prev) => !prev)}
                  className={`glass-btn-secondary px-3.5 py-2.5 rounded-xl text-[13px] font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                    isDossierDropdownOpen ? 'border-indigo-400/60 text-white bg-white/10' : 'hover:border-indigo-400/40 text-slate-200 hover:text-white'
                  }`}
                  title="Export or preview candidate admissions dossier"
                  aria-expanded={isDossierDropdownOpen}
                  aria-haspopup="true"
                >
                  <span className={`material-symbols-outlined text-[16px] text-rose-400 ${isExportingDirectly ? 'animate-spin' : ''}`}>
                    {isExportingDirectly ? 'progress_activity' : 'picture_as_pdf'}
                  </span>
                  <span>Export Dossier</span>
                  <span className={`material-symbols-outlined text-[16px] text-slate-400 transition-transform duration-200 ${isDossierDropdownOpen ? 'rotate-180 text-white' : ''}`}>
                    expand_more
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isDossierDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-[var(--c-surface)]/95 backdrop-blur-2xl border border-white/15 shadow-[0_20px_40px_rgba(22,24,29,0.12)] p-2 z-50 flex flex-col gap-1 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[12.5px] font-bold text-slate-400 flex items-center justify-between border-b border-white/10 pb-1.5 mb-0.5">
                      <span>Admissions Dossier</span>
                      <span className="text-[12px] text-indigo-300 font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/30">PDF</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsDossierDropdownOpen(false);
                        setIsPreviewModalOpen(true);
                      }}
                      className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-white/[0.08] text-left transition-colors cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-0.5 text-indigo-400 group-hover:bg-indigo-500/25 transition-colors">
                        <span className="material-symbols-outlined text-[17px]">preview</span>
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold text-white group-hover:text-indigo-300 transition-colors">
                          Preview PDF Dossier
                        </div>
                        <div className="text-[12.5px] text-slate-400 leading-snug">
                          Review candidate dossier in-app before saving
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsDossierDropdownOpen(false);
                        handleExportPDF();
                      }}
                      disabled={isExportingDirectly}
                      className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-white/[0.08] text-left transition-colors cursor-pointer group disabled:opacity-50"
                    >
                      <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 mt-0.5 text-rose-400 group-hover:bg-rose-500/25 transition-colors">
                        <span className={`material-symbols-outlined text-[17px] ${isExportingDirectly ? 'animate-spin' : ''}`}>
                          {isExportingDirectly ? 'progress_activity' : 'download'}
                        </span>
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold text-white group-hover:text-rose-300 transition-colors">
                          {isExportingDirectly ? 'Generating PDF...' : 'Download PDF Dossier'}
                        </div>
                        <div className="text-[12.5px] text-slate-400 leading-snug">
                          Instant complete candidate portfolio (.pdf)
                        </div>
                      </div>
                    </button>

                    <div className="h-[1px] bg-white/10 my-1 mx-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setIsDossierDropdownOpen(false);
                        setIsExportModalOpen(true);
                      }}
                      className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-white/[0.08] text-left transition-colors cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-[var(--c-line-strong)] flex items-center justify-center shrink-0 mt-0.5 text-amber-400 group-hover:bg-white/[0.03] transition-colors">
                        <span className="material-symbols-outlined text-[17px]">tune</span>
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold text-white group-hover:text-amber-300 transition-colors">
                          Customize Dossier...
                        </div>
                        <div className="text-[12.5px] text-slate-400 leading-snug">
                          Configure included sections, schools & options
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </PhotoBanner>

        <ScoreStage analysis={analysis} />

        <div className="flex flex-col">
          {/* Profile Completeness Gauge Bar */}
          <div 
            id="profile-completeness-gauge"
            className="flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium text-slate-200">Profile Completeness</span>
                <span className={`px-2 py-0.5 rounded text-[12.5px] font-medium border transition-colors ${completenessData.statusColor}`}>
                  {completenessData.statusLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[14px] font-black text-white tracking-tight flex items-baseline gap-0.5">
                  <motion.span
                    key={completenessData.total}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-[17px] font-black text-white "
                  >
                    {completenessData.total}%
                  </motion.span>
                </span>

                <button
                  onClick={() => setShowCompletenessDetails(!showCompletenessDetails)}
                  className="text-[12.5px] text-slate-400 hover:text-indigo-300 transition-colors flex items-center gap-0.5 cursor-pointer py-2.5 md:py-0"
                  title="Toggle section completeness breakdown"
                >
                  <span>{showCompletenessDetails ? 'Hide breakdown' : 'Details'}</span>
                  <span className="material-symbols-outlined text-[14px]">
                    {showCompletenessDetails ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
              </div>
            </div>

            <CaliperScale value={completenessData.total} />

            {/* Expandable Breakdown Pill Badges */}
            <AnimatePresence>
              {showCompletenessDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="pt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 overflow-hidden"
                >
                  {completenessData.breakdown.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={item.action}
                      className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-indigo-500/40 transition-all cursor-pointer flex flex-col justify-between gap-1 group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-semibold text-slate-300 group-hover:text-white transition-colors truncate">
                          {item.name}
                        </span>
                        {item.isComplete ? (
                          <span className="material-symbols-outlined text-[14px] text-emerald-400" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                        ) : (
                          <span className="material-symbols-outlined text-[14px] text-slate-500 group-hover:text-amber-400 transition-colors">
                            pending
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[12px] text-slate-400">
                        <span>{item.hint}</span>
                        <span className="font-bold text-slate-300">{item.score}/{item.max}</span>
                      </div>

                      {/* Mini Bar */}
                      <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${
                            item.isComplete
                              ? 'bg-emerald-400'
                              : 'bg-indigo-400'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.score / item.max) * 100}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.05 }}
                        />
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Highest-leverage move */}
      <EssayNudge narrativeScore={analysis.narrativeCohesionScore} onStart={() => onNavigate('essays')} />

      <section className="rounded-[1.75rem] bg-[#2436b8] text-white p-6 md:p-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col items-start gap-5">
          <h2 className="title-card text-[clamp(1.75rem,3.6vw,3.25rem)]">{highestLeverageMove.title}</h2>
          <p className="text-[16px] md:text-[17px] leading-relaxed text-white/85 max-w-[58ch]">
            {highestLeverageMove.description}
          </p>
          <button
            onClick={highestLeverageMove.actionTarget}
            className="rounded-full bg-[#ffb548] hover:bg-[#ffc873] text-[#1c1100] font-semibold px-7 py-3 text-[15px] cursor-pointer transition-[background-color,transform] active:scale-[0.97]"
          >
            {highestLeverageMove.actionLabel}
          </button>
        </div>

        <div className="flex flex-col justify-between gap-6">
          {analysis.immediateNextSteps && analysis.immediateNextSteps.length > 0 && (
            <ul className="border-t border-white/25">
              {analysis.immediateNextSteps.slice(0, 3).map((step) => (
                <li key={step.id} className="border-b border-white/25">
                  <button onClick={() => onNavigate('results')} className="w-full py-4 flex items-start gap-3 text-left text-[15px] cursor-pointer hover:opacity-80">
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                      {step.completed ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <span>{step.text}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium">
            <button onClick={onOpenContextNotes} className="underline underline-offset-4 cursor-pointer py-2.5 md:py-0">Context notes</button>
            <button onClick={onOpenReviewDrafts} className="underline underline-offset-4 cursor-pointer py-2.5 md:py-0">Review drafts</button>
            <button onClick={() => onNavigate('results')} className="underline underline-offset-4 cursor-pointer py-2.5 md:py-0">Detailed roadmap</button>
          </div>
        </div>
      </section>

      <p className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[14px] text-slate-400">
        <button onClick={() => onNavigate('activities')} className="hover:text-white cursor-pointer py-2.5 md:py-0">{totalPursuits} activities logged</button>
        <button onClick={() => onNavigate('builder')} className="hover:text-white cursor-pointer py-2.5 md:py-0">{totalAwards} honors and awards</button>
        {userProfile.lastAnalyzedDate && (
          <button onClick={() => onNavigate('results')} className="hover:text-white cursor-pointer py-2.5 md:py-0">Last evaluation: {userProfile.lastAnalyzedDate}</button>
        )}
      </p>

      {/* College Application Timeline Component */}
      <CollegeApplicationTimeline
        userProfile={userProfile}
        onNavigate={onNavigate}
        onUpdateProfile={onUpdateProfile}
      />

      {/* Target Universities Portfolio Widget */}
      <TargetCollegesSummaryWidget
        userProfile={userProfile}
        onNavigate={onNavigate}
        onUpdateProfile={onUpdateProfile || (() => {})}
      />

      {/* Export PDF Dossier Modal */}
      <ExportPDFModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        userProfile={userProfile}
        analysis={analysis}
        onSuccessToast={showToast}
        onOpenPreview={() => setIsPreviewModalOpen(true)}
      />

      {/* In-App PDF Preview Modal */}
      <PDFPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        userProfile={userProfile}
        analysis={analysis}
        onSuccessToast={showToast}
      />
    </div>
  );
};

