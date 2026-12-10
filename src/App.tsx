import { MotionConfig, motion } from 'motion/react';
import React, { useState, useEffect, useRef } from 'react';
import { ActiveScreen, ActivityItem, AwardItem, UserProfile, AnalysisResult, AuthUser } from './types';
import { INITIAL_USER_PROFILE, INITIAL_ANALYSIS_RESULT, EMPTY_USER_PROFILE, computeLocalAnalysis } from './data/initialData';
import { AppNav } from './components/AppNav';
import { LandingView } from './components/LandingView';
import { DashboardView } from './components/DashboardView';
import { ProfileBuilderView } from './components/ProfileBuilderView';
import { ResultsView } from './components/ResultsView';
import { ActivitiesView } from './components/ActivitiesView';
import { AdmissionsCoachView } from './components/AdmissionsCoachView';
import { UniversitiesView } from './components/UniversitiesView';
import { FloatingCoachWidget, resetFloatingCoachMessageSession } from './components/FloatingCoachWidget';
import { SettingsView } from './components/SettingsView';
import { AuthView } from './components/AuthView';
import { AddActivityModal } from './components/AddActivityModal';
import { AddAwardModal } from './components/AddAwardModal';
import { ContextNotesModal } from './components/ContextNotesModal';
import { ReviewDraftsModal } from './components/ReviewDraftsModal';
import { UpgradeModal } from './components/UpgradeModal';
import { EssaysView } from './components/EssaysView';
import { SaveStatusIndicator } from './components/SaveStatusIndicator';
import { ProfileGateOverlay } from './components/ProfileGateOverlay';
import { CoachChatProvider } from './context/CoachChatContext';
import { getStoredAuthUser, signOutUser, syncSessionFromSupabase, getSessionToken } from './lib/supabaseClient';
import { getApiHeaders, getAnalyticsDeviceId } from './utils/apiClient';
import { trackAuthenticatedVisit, trackDeviceVisit, trackMilestone, type Milestone } from './utils/usageTracking';
import { AdminApp } from './admin/AdminApp';
import { TermsView } from './components/TermsView';
import { TermsAcceptanceModal } from './components/TermsAcceptanceModal';
import { ClaimView } from './components/ClaimView';
import { ProClaimBanner } from './components/ProClaimBanner';
import { getPendingClaimCode } from './utils/proClaim';
import { needsTermsAcceptance } from './lib/terms';
import { takeOAuthReturn } from './lib/googleAuth';

const PROFILE_STORAGE_KEY = 'caliber_user_profile';

const profileFromAuthUser = (user: AuthUser): UserProfile => ({
  ...EMPTY_USER_PROFILE,
  name: user.name || '',
  intendedMajor: user.intendedMajor || '',
});

function StudentApp() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('landing');
  const [pendingScreen, setPendingScreen] = useState<ActiveScreen | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    // Start with empty profile — the real profile loads once auth resolves
    return EMPTY_USER_PROFILE;
  });
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredAuthUser());
  const currentUserRef = useRef<AuthUser | null>(currentUser);
  currentUserRef.current = currentUser;
  const isAdminUser = currentUser?.role === 'admin' || currentUser?.username?.toLowerCase() === 'faxriyor';

  useEffect(() => {
    const controller = new AbortController();
    const visit = () => {
      if (document.visibilityState === 'visible') {
        void trackDeviceVisit(controller.signal);
        if (currentUser && !currentUser.id.startsWith('demo-') && !currentUser.id.startsWith('applicant-')) {
          void trackAuthenticatedVisit(controller.signal);
        }
      }
    };
    visit();
    document.addEventListener('visibilitychange', visit);
    return () => { controller.abort(); document.removeEventListener('visibilitychange', visit); };
  }, [currentUser?.id, activeScreen]);

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult>(INITIAL_ANALYSIS_RESULT);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);


  // Central Navigation handler with auth enforcement
  const handleNavigate = (targetScreen: ActiveScreen) => {
    const user = currentUserRef.current || getStoredAuthUser();
    if (!user && targetScreen !== 'landing' && targetScreen !== 'auth') {
      setPendingScreen(targetScreen);
      setActiveScreen('auth');
    } else {
      if (targetScreen === 'auth') {
        if (!pendingScreen) {
          setPendingScreen('dashboard');
        }
      } else {
        setPendingScreen(null);
      }
      setActiveScreen(targetScreen);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Guard protected screens if user becomes unauthenticated
  useEffect(() => {
    const user = currentUser || getStoredAuthUser();
    if (!user && activeScreen !== 'landing' && activeScreen !== 'auth') {
      setPendingScreen(activeScreen);
      setActiveScreen('auth');
    }
  }, [currentUser, activeScreen]);

  // Arriving from the webinar QR code without an account: go straight to sign-in.
  useEffect(() => {
    if (getPendingClaimCode() && !currentUserRef.current && !getStoredAuthUser()) handleNavigate('auth');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Restore session on page reload — load the user's own saved profile
  useEffect(() => {
    syncSessionFromSupabase().then(async (user) => {
      // Back from Google: open where the student was heading, or sign-in if they cancelled.
      const oauthReturn = takeOAuthReturn();
      if (user) {
        currentUserRef.current = user;
        setCurrentUser(user);
        if (oauthReturn) handleNavigate(oauthReturn);

        const userProfileKey = `${PROFILE_STORAGE_KEY}_${user.id}`;
        let savedProfile: UserProfile | null = null;
        try {
          const stored = localStorage.getItem(userProfileKey);
          if (stored) savedProfile = JSON.parse(stored);
        } catch {}

        if (savedProfile) {
          // Already has a profile stored for this user — restore it
          const next = {
            ...savedProfile,
            name: user.name || savedProfile.name,
            intendedMajor: user.intendedMajor || savedProfile.intendedMajor,
            targetColleges: savedProfile.targetColleges?.length ? savedProfile.targetColleges : EMPTY_USER_PROFILE.targetColleges,
          };
          setUserProfile(next);
          syncExistingStudentData(next);
        } else {
          // Session restored but no local profile — fetch from Supabase
          const token = await getSessionToken();
          if (token) {
            const headers = { 'x-api-key': 'caliber-secret-key', Authorization: `Bearer ${token}` };
            const [actRes, honRes] = await Promise.allSettled([
              fetch('/api/student/activities', { headers }).then((r) => r.ok ? r.json() : null),
              fetch('/api/student/honors', { headers }).then((r) => r.ok ? r.json() : null),
            ]);
            const baseProfile = profileFromAuthUser(user);
            const remoteActivities = actRes.status === 'fulfilled' ? actRes.value?.activities : null;
            const remoteHonors    = honRes.status  === 'fulfilled' ? honRes.value?.honors    : null;
            const next = {
              ...baseProfile,
              activities: remoteActivities?.length ? remoteActivities : [],
              awards:     remoteHonors?.length     ? remoteHonors     : [],
            };
            setUserProfile(next);
            syncExistingStudentData(next);
            try { localStorage.setItem(userProfileKey, JSON.stringify(next)); } catch {}
          } else {
            setUserProfile(profileFromAuthUser(user));
          }
        }
      } else if (oauthReturn) {
        handleNavigate('auth');
      }
    });
  }, []);

  const handleSignOut = async () => {
    await signOutUser();
    resetFloatingCoachMessageSession();
    currentUserRef.current = null;
    setCurrentUser(null);
    setPendingScreen(null);
    setActiveScreen('landing');
  };

  const handleUserChange = async (user: AuthUser | null, targetScreen?: ActiveScreen) => {
    if (user) resetFloatingCoachMessageSession();
    currentUserRef.current = user;
    setCurrentUser(user);

    if (user) {
      // Check localStorage for a profile already saved under this user's ID
      const userProfileKey = `${PROFILE_STORAGE_KEY}_${user.id}`;
      let savedProfile: UserProfile | null = null;
      try {
        const stored = localStorage.getItem(userProfileKey);
        if (stored) savedProfile = JSON.parse(stored);
      } catch {}

      if (savedProfile) {
        // Returning user — restore their saved profile
        const next = {
          ...savedProfile,
          name: user.name || savedProfile.name,
          intendedMajor: user.intendedMajor || savedProfile.intendedMajor,
          targetColleges: savedProfile.targetColleges?.length ? savedProfile.targetColleges : EMPTY_USER_PROFILE.targetColleges,
        };
        setUserProfile(next);
        syncExistingStudentData(next);
        try { localStorage.setItem(userProfileKey, JSON.stringify(next)); } catch {}
      } else {
        // First login — start with a clean empty profile, then load Supabase data if any
        const baseProfile = profileFromAuthUser(user);
        setUserProfile(baseProfile);

        const token = await getSessionToken();
        if (token) {
          const headers = { 'x-api-key': 'caliber-secret-key', 'x-device-id': getAnalyticsDeviceId(), Authorization: `Bearer ${token}` };
          const [actRes, honRes] = await Promise.allSettled([
            fetch('/api/student/activities', { headers }).then((r) => r.ok ? r.json() : null),
            fetch('/api/student/honors', { headers }).then((r) => r.ok ? r.json() : null),
          ]);
          setUserProfile((prev) => {
            const next = { ...prev };
            const remoteActivities = actRes.status === 'fulfilled' ? actRes.value?.activities : null;
            const remoteHonors    = honRes.status  === 'fulfilled' ? honRes.value?.honors    : null;
            if (remoteActivities?.length) next.activities = remoteActivities;
            if (remoteHonors?.length)     next.awards     = remoteHonors;
            try { localStorage.setItem(userProfileKey, JSON.stringify(next)); } catch {}
            return next;
          });
        } else {
          try { localStorage.setItem(userProfileKey, JSON.stringify(baseProfile)); } catch {}
        }
      }
    }

    if (user && targetScreen) {
      setPendingScreen(null);
      setActiveScreen(targetScreen);
    }
  };

  // Modals
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [isAddAwardOpen, setIsAddAwardOpen] = useState(false);
  const [isContextNotesOpen, setIsContextNotesOpen] = useState(false);
  const [isReviewDraftsOpen, setIsReviewDraftsOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  // Helper to trigger real-time saving feedback and persistent storage
  const triggerAutoSave = (updatedProfile: UserProfile) => {
    setSaveStatus('saving');
    setHasUnsavedChanges(true);
    try {
      const userId = currentUserRef.current?.id;
      const key = userId ? `${PROFILE_STORAGE_KEY}_${userId}` : PROFILE_STORAGE_KEY;
      localStorage.setItem(key, JSON.stringify(updatedProfile));
    } catch (e) {
      console.warn('Failed to persist profile:', e);
    }
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus('saved');
    }, 650);
  };

  // Profile update handler
  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const next = { ...prev, ...updated };
      triggerAutoSave(next);
      return next;
    });
  };

  // ── Supabase sync helpers (fire-and-forget, localStorage is still primary) ──

  const studentApiHeaders = async (): Promise<Record<string, string> | null> => {
    const token = await getSessionToken();
    if (!token) return null;
    return {
      'Content-Type': 'application/json',
      'x-device-id': getAnalyticsDeviceId(),
      Authorization: `Bearer ${token}`,
    };
  };

  const syncStudentChange = async (path: string, method: 'POST' | 'DELETE', body?: unknown) => {
    // Demo/offline accounts have no Supabase session, so their local profile
    // should not be reported as a failed cloud save.
    if (!currentUserRef.current || currentUserRef.current.id.startsWith('demo-') || currentUserRef.current.id.startsWith('applicant-')) return;
    const owner = currentUserRef.current?.id;
    try {
      const headers = await studentApiHeaders();
      if (!headers) return;
      const response = await fetch(path, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) });
      if (!response.ok) throw new Error('Cloud save failed. Your changes are saved on this device; try saving again.');
    } catch (error) {
      if (currentUserRef.current?.id === owner) setSyncError(error instanceof Error ? error.message : 'Cloud save failed.');
    }
  };

  const handleAccountChange = (user: AuthUser) => {
    currentUserRef.current = user;
    setCurrentUser(user);
    if (user.name && user.name !== userProfile.name) {
      handleUpdateProfile({ name: user.name });
    }
  };
  const syncActivityToSupabase = (activity: ActivityItem) => syncStudentChange('/api/student/activities', 'POST', activity);
  const removeActivityFromSupabase = (id: string) => syncStudentChange('/api/student/activities/' + encodeURIComponent(id), 'DELETE');
  const syncHonorToSupabase = (honor: AwardItem) => syncStudentChange('/api/student/honors', 'POST', honor);
  const removeHonorFromSupabase = (id: string) => syncStudentChange('/api/student/honors/' + encodeURIComponent(id), 'DELETE');
  const syncExistingStudentData = (profile: UserProfile) => {
    profile.activities.forEach(syncActivityToSupabase);
    profile.awards.forEach(syncHonorToSupabase);
  };


  // Activity handlers
  const handleAddActivity = (activity: ActivityItem) => {
    setUserProfile((prev) => {
      const next = {
        ...prev,
        activities: [...prev.activities, activity]
      };
      triggerAutoSave(next);
      return next;
    });
    syncActivityToSupabase(activity);
  };

  const handleDeleteActivity = (id: string) => {
    setUserProfile((prev) => {
      const next = {
        ...prev,
        activities: prev.activities.filter((a) => a.id !== id)
      };
      triggerAutoSave(next);
      return next;
    });
    removeActivityFromSupabase(id);
  };

  const handleUpdateActivities = (activities: ActivityItem[]) => {
    setUserProfile((prev) => {
      const next = { ...prev, activities };
      triggerAutoSave(next);
      return next;
    });
    const previous = new Map(userProfile.activities.map((activity) => [activity.id, activity]));
    activities.forEach((activity) => {
      if (JSON.stringify(previous.get(activity.id)) !== JSON.stringify(activity)) syncActivityToSupabase(activity);
    });
  };

  // Award handlers
  const handleAddAward = (award: AwardItem) => {
    setUserProfile((prev) => {
      const next = {
        ...prev,
        awards: [...prev.awards, award]
      };
      triggerAutoSave(next);
      return next;
    });
    syncHonorToSupabase(award);
  };

  const handleDeleteAward = (id: string) => {
    setUserProfile((prev) => {
      const next = {
        ...prev,
        awards: prev.awards.filter((a) => a.id !== id)
      };
      triggerAutoSave(next);
      return next;
    });
    removeHonorFromSupabase(id);
  };

  // Checklist handler in Results
  const handleToggleStep = (stepId: string) => {
    setAnalysisResult((prev) => ({
      ...prev,
      immediateNextSteps: prev.immediateNextSteps.map((step) =>
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    }));
  };

  const handleAddCustomStep = (text: string) => {
    setAnalysisResult((prev) => ({
      ...prev,
      immediateNextSteps: [
        ...prev.immediateNextSteps,
        { id: `step-${Date.now()}`, text, completed: false }
      ]
    }));
  };

  // Core AI Analysis runner
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    let finalAnalysis: AnalysisResult = INITIAL_ANALYSIS_RESULT;
    try {
      const response = await fetch('/api/analyze-profile', {
        method: 'POST',
        headers: await getApiHeaders(),
        body: JSON.stringify({ profile: userProfile })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.analysis && userProfile.activities.length > 0) {
          finalAnalysis = data.analysis;
          setAnalysisResult(data.analysis);
        } else {
          // Fallback to local heuristic evaluation engine
          finalAnalysis = computeLocalAnalysis(userProfile);
          setAnalysisResult(finalAnalysis);
        }
      } else {
        finalAnalysis = computeLocalAnalysis(userProfile);
        setAnalysisResult(finalAnalysis);
      }
    } catch (err) {
      console.warn('Backend call failed, using local model:', err);
      finalAnalysis = computeLocalAnalysis(userProfile);
      setAnalysisResult(finalAnalysis);
    } finally {
      setIsAnalyzing(false);
      setHasUnsavedChanges(false);
      setSaveStatus('saved');

      // Compute latest snapshot metrics
      const leadershipCount = userProfile.activities.filter((a) => a.isLeadership || a.tier <= 2).length;
      const leadershipScore = Math.min(96, Math.max(50, 60 + leadershipCount * 8));
      const awardsScore = Math.min(95, Math.max(45, 55 + userProfile.awards.length * 12));
      const parsedSat = parseInt(userProfile.satScore, 10);
      let testingScore = 78;
      if (!isNaN(parsedSat) && parsedSat > 0) {
        testingScore = Math.min(99, Math.max(50, Math.round(((parsedSat - 1100) / 500) * 45 + 54)));
      }
      const overallScore = Math.round(
        (finalAnalysis.academicRigorScore +
          finalAnalysis.extracurricularDepthScore +
          leadershipScore +
          awardsScore +
          finalAnalysis.narrativeCohesionScore +
          testingScore) / 6
      );

      const newSnapshot = {
        id: `eval-${Date.now()}`,
        date: 'Current (Aug 2026)',
        timestamp: Date.now(),
        overallScore,
        academicRigorScore: finalAnalysis.academicRigorScore,
        extracurricularDepthScore: finalAnalysis.extracurricularDepthScore,
        narrativeCohesionScore: finalAnalysis.narrativeCohesionScore,
        leadershipScore,
        honorsScore: awardsScore,
        testingReadinessScore: testingScore,
        benchmarkTargetScore: 88,
        keyMilestoneEvent: `Updated Analysis: ${finalAnalysis.spikeCategory || 'Admissions Audit'}`,
        overallRating: finalAnalysis.overallRating,
        notes: finalAnalysis.aiInsight ? finalAnalysis.aiInsight.slice(0, 110) + '...' : 'Audited profile updates.'
      };

      setUserProfile((prev) => {
        const existingHistory = prev.analysisHistory || [];
        const filtered = existingHistory.filter((h) => !h.date.includes('Current'));
        const next = {
          ...prev,
          lastAnalyzedDate: 'Just now',
          analysisHistory: [...filtered, newSnapshot]
        };
        try {
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
        } catch (e) {
          console.warn('Failed to save updated history:', e);
        }
        return next;
      });
      setActiveScreen('results');
    }
  };

  const isProfileIncomplete =
    !userProfile.unweightedGpa ||
    !userProfile.intendedMajor ||
    !userProfile.graduationYear;
  // Admin accounts use the app to inspect and test analysis flows, so they
  // should not be blocked by the student profile-completeness gate.
  const showProfileGate = !isAdminUser && isProfileIncomplete && activeScreen !== 'builder';

  // Activation milestones: the server keeps one per account; this ref only
  // avoids resending them on every re-render within this browser session.
  const sentMilestonesRef = useRef(new Set<string>());
  const hasAnalysis = (userProfile.analysisHistory?.length ?? 0) > 0;
  const viewingResults = activeScreen === 'results' && hasAnalysis;
  useEffect(() => {
    const userId = currentUser?.id;
    if (!userId || userId.startsWith('demo-') || userId.startsWith('applicant-')) return;
    const reached: Milestone[] = [];
    if (!isProfileIncomplete) reached.push('profile_completed');
    if (viewingResults) reached.push('first_results_viewed');
    for (const milestone of reached) {
      const key = `${userId}:${milestone}`;
      if (sentMilestonesRef.current.has(key)) continue;
      sentMilestonesRef.current.add(key);
      void trackMilestone(milestone);
    }
  }, [currentUser?.id, isProfileIncomplete, viewingResults]);

  return (
    <CoachChatProvider key={currentUser?.id || 'guest'} userProfile={userProfile} analysis={analysisResult} storageScope={currentUser?.id || 'guest'}>
      <div className="min-h-dvh bg-[var(--c-bg)] text-[var(--c-ink)] flex flex-col font-sans relative selection:bg-indigo-500/30 selection:text-white">
        {needsTermsAcceptance(currentUser) && (
          <TermsAcceptanceModal onAccepted={handleAccountChange} onDecline={handleSignOut} />
        )}
        <ProClaimBanner userId={currentUser?.id ?? null} />
        {syncError && <div role="alert" className="fixed bottom-4 left-4 right-4 z-[100] rounded-xl bg-amber-950 border border-amber-500 p-4 text-amber-100">
          {syncError}<button className="ml-4 underline" onClick={() => setSyncError(null)}>Dismiss</button>
        </div>}
        {/* Global Ambient Glow Orbs for Frosted Glass depth */}

        {/* If Landing view is selected, render full Landing page with top nav */}
        {activeScreen === 'landing' ? (
          <LandingView
            onNavigate={handleNavigate}
            onOpenUpgrade={() => setIsUpgradeOpen(true)}
            currentUser={currentUser}
            onSignOut={handleSignOut}
            hasUnsavedChanges={hasUnsavedChanges}
            saveStatus={saveStatus}
            onReanalyze={handleRunAnalysis}
            isAnalyzing={isAnalyzing}
          />
        ) : activeScreen === 'auth' ? (
          <div className="min-h-screen bg-[var(--c-bg)] flex flex-col">
            <LandingView
              onNavigate={handleNavigate}
              onOpenUpgrade={() => setIsUpgradeOpen(true)}
              currentUser={currentUser}
              onSignOut={handleSignOut}
              hasUnsavedChanges={hasUnsavedChanges}
              saveStatus={saveStatus}
              onReanalyze={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
            />
            <div className="fixed inset-0 z-50 bg-[var(--c-bg)]/95 backdrop-blur-2xl overflow-y-auto pt-10 pb-16">
              <AuthView
                onNavigate={handleNavigate}
                currentUser={currentUser}
                onUserChange={handleUserChange}
                pendingScreen={pendingScreen}
              />
            </div>
          </div>
        ) : (
          /* App view with top navigation */
          <div className="flex flex-col h-dvh overflow-hidden bg-[var(--c-bg)] relative">
            <AppNav
              currentScreen={activeScreen}
              onNavigate={handleNavigate}
              userProfile={userProfile}
              onOpenUpgrade={() => setIsUpgradeOpen(true)}
              currentUser={currentUser}
              onSignOut={handleSignOut}
              status={
                <SaveStatusIndicator
                  saveStatus={saveStatus}
                  hasUnsavedChanges={hasUnsavedChanges}
                  onReanalyze={handleRunAnalysis}
                  isAnalyzing={isAnalyzing}
                />
              }
            />

            <div className="flex-1 min-h-0 flex flex-col relative">
              {/* Main Content Area */}
              <main key={activeScreen} className="flex-1 min-h-0 overflow-y-auto bg-transparent pb-20 md:pb-0">
                <motion.div
                  className="h-full page-enter"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                {activeScreen === 'dashboard' && (
                  <DashboardView
                    userProfile={userProfile}
                    analysis={analysisResult}
                    onNavigate={handleNavigate}
                    onUpdateProfile={handleUpdateProfile}
                    onReanalyze={handleRunAnalysis}
                    isAnalyzing={isAnalyzing}
                    hasUnsavedChanges={hasUnsavedChanges}
                    onOpenContextNotes={() => setIsContextNotesOpen(true)}
                    onOpenReviewDrafts={() => setIsReviewDraftsOpen(true)}
                  />
                )}

                {activeScreen === 'coach' && (
                  <AdmissionsCoachView
                    userProfile={userProfile}
                    analysis={analysisResult}
                    onNavigate={handleNavigate}
                    onOpenContextNotes={() => setIsContextNotesOpen(true)}
                  />
                )}

                {activeScreen === 'colleges' && (
                  <UniversitiesView
                    userProfile={userProfile}
                    onUpdateProfile={handleUpdateProfile}
                    onNavigate={handleNavigate}
                  />
                )}

                {activeScreen === 'builder' && (
                  <ProfileBuilderView
                    userProfile={userProfile}
                    onUpdateProfile={handleUpdateProfile}
                    onNavigate={handleNavigate}
                    onRunAnalysis={handleRunAnalysis}
                    isAnalyzing={isAnalyzing}
                    hasUnsavedChanges={hasUnsavedChanges}
                    onOpenAddActivity={() => setIsAddActivityOpen(true)}
                    onOpenAddAward={() => setIsAddAwardOpen(true)}
                    onDeleteActivity={handleDeleteActivity}
                    onDeleteAward={handleDeleteAward}
                  />
                )}

                {activeScreen === 'results' && (
                  <ResultsView
                    userProfile={userProfile}
                    analysis={analysisResult}
                    onNavigate={handleNavigate}
                    onToggleStep={handleToggleStep}
                    onAddCustomStep={handleAddCustomStep}
                  />
                )}

                {activeScreen === 'activities' && (
                  <ActivitiesView
                    userProfile={userProfile}
                    onUpdateActivities={handleUpdateActivities}
                    onOpenAddActivity={() => setIsAddActivityOpen(true)}
                    onNavigate={handleNavigate}
                  />
                )}

                {activeScreen === 'essays' && <EssaysView onOpenUpgrade={() => setIsUpgradeOpen(true)} />}

                {activeScreen === 'settings' && (
                  <SettingsView
                    userProfile={userProfile}
                    currentUser={currentUser}
                    onUpdateProfile={handleUpdateProfile}
                    onAccountChange={handleAccountChange}
                    onNavigate={handleNavigate}
                  />
                )}
                </motion.div>
              </main>

            {/* Profile completion gate — shown on all screens except builder */}
            {showProfileGate && (
              <ProfileGateOverlay onNavigateToBuilder={() => handleNavigate('builder')} />
            )}
            </div>
          </div>
        )}

        {/* Floating AI Admissions Coach Quick Access Widget - Fixed on all pages */}
        <FloatingCoachWidget
          key={currentUser?.id || 'guest'}
          currentScreen={activeScreen}
          onNavigate={handleNavigate}
          userProfile={userProfile}
          analysis={analysisResult}
          username={currentUser?.username || currentUser?.name}
        />

        {/* Interactive Modals */}
        <AddActivityModal
          isOpen={isAddActivityOpen}
          onClose={() => setIsAddActivityOpen(false)}
          onAdd={handleAddActivity}
        />

        <AddAwardModal
          isOpen={isAddAwardOpen}
          onClose={() => setIsAddAwardOpen(false)}
          onAdd={handleAddAward}
        />

        <ContextNotesModal
          isOpen={isContextNotesOpen}
          onClose={() => setIsContextNotesOpen(false)}
          currentNotes={userProfile.contextNotes}
          onSave={(notes) => handleUpdateProfile({ contextNotes: notes })}
        />

        <ReviewDraftsModal
          isOpen={isReviewDraftsOpen}
          onClose={() => setIsReviewDraftsOpen(false)}
        />

        <UpgradeModal
          isOpen={isUpgradeOpen}
          onClose={() => setIsUpgradeOpen(false)}
        />
      </div>
    </CoachChatProvider>
  );
}

export default function App() {
  if (window.location.pathname === '/terms') {
    return <TermsView />;
  }
  if (window.location.pathname === '/claim') {
    return <ClaimView />;
  }
  if (window.location.pathname === '/rais' || window.location.pathname.startsWith('/rais/')) {
    return <AdminApp />;
  }
  return (
    <MotionConfig reducedMotion="user">
      <StudentApp />
    </MotionConfig>
  );
}
