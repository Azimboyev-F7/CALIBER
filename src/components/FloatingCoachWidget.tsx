import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { ActiveScreen, AnalysisResult, UserProfile } from '../types';
import { AdmissionsCoachChat } from './AdmissionsCoachChat';
import { useCoachChat } from '../context/CoachChatContext';

interface FloatingCoachWidgetProps {
  currentScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  userProfile: UserProfile;
  analysis: AnalysisResult;
  username?: string;
}

export interface ProactiveCoachTip {
  id: string;
  category: 'humor' | 'cheer' | 'roast' | 'vibe' | 'lore' | 'hype';
  tagLabel: string;
  tagColor: string;
  icon: string;
  headline: string;
  message: string;
  actionPrompt: string;
  actionLabel: string;
}

const PROACTIVE_INTERVAL_MS = 60_000;
const INITIAL_PROACTIVE_DELAY_MS = 16_000;
const PROACTIVE_DISPLAY_DURATION_MS = 9_500;
const LAST_TIP_ID_KEY = 'caliber_coach_fun_last_tip_v3';

export const resetFloatingCoachMessageSession = () => {
  try {
    sessionStorage.removeItem(LAST_TIP_ID_KEY);
  } catch {
    // Session storage may be unavailable in privacy-restricted browsers.
  }
};

const getLastProactiveTipId = () => {
  try { return sessionStorage.getItem(LAST_TIP_ID_KEY); } catch { return null; }
};

export const FloatingCoachWidget: React.FC<FloatingCoachWidgetProps> = ({
  currentScreen,
  onNavigate,
  userProfile,
  analysis,
  username
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTip, setActiveTip] = useState<ProactiveCoachTip | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [timeRemainingMs, setTimeRemainingMs] = useState(PROACTIVE_DISPLAY_DURATION_MS);

  const { isLoading, messages, activePrompt, sendMessage } = useCoachChat();
  const previousTipIdRef = useRef<string | null>(getLastProactiveTipId());
  const nextTipDelayRef = useRef(INITIAL_PROACTIVE_DELAY_MS);
  const lastTickRef = useRef(Date.now());

  // Curated fun, witty jokes, roasts, and mood-boosting cheers
  const availableTips = useMemo((): ProactiveCoachTip[] => {
    const studentName = (username || userProfile.name || 'there').trim().split(/\s+/)[0];
    const majorName = userProfile.intendedMajor?.trim() || 'your dream major';

    return [
      {
        id: 'joke-rude-apply',
        category: 'humor',
        tagLabel: '😂 Reality Check',
        tagColor: 'text-amber-300 bg-white/[0.03] border-[var(--c-line-strong)]',
        icon: 'sentiment_very_satisfied',
        headline: 'Unwritten Rule #1',
        message: 'Your dream university won’t apply to itself. Rude, honestly. 😒',
        actionPrompt: 'Give me a witty, humorous pep talk to get me excited about applying to college!',
        actionLabel: 'Pep Talk Me 💖'
      },
      {
        id: 'joke-not-cooked',
        category: 'cheer',
        tagLabel: '🍳 Chef Mode',
        tagColor: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40',
        icon: 'verified',
        headline: 'Audit Verdict',
        message: 'I ran the predictive algorithms on your profile. Good news: You’re not cooked! You’re actually cooking. 🔥',
        actionPrompt: 'Tell me why my profile is cooking and what my strongest competitive advantages are!',
        actionLabel: 'Why Am I Cooking? 🍳'
      },
      {
        id: 'joke-roommate-procrastinating',
        category: 'roast',
        tagLabel: '🏃 Procrastination Alert',
        tagColor: 'text-indigo-300 bg-indigo-500/20 border-indigo-500/40',
        icon: 'schedule',
        headline: 'Roommate Radar',
        message: 'Your future college roommate is probably scrolling TikTok right now. Perfect time to outwork them! 💨',
        actionPrompt: 'Give me 1 quick 15-minute admissions task I can knock out right now to feel productive!',
        actionLabel: '15-Min Quick Win ⚡'
      },
      {
        id: 'joke-manifesting-bed',
        category: 'humor',
        tagLabel: '✨ Manifestation Lab',
        tagColor: 'text-purple-300 bg-purple-500/20 border-purple-500/40',
        icon: 'magic_button',
        headline: 'Extra Credit',
        message: 'Manifesting Stanford from your bed is 10/10 vibes. Submitting the actual application is 11/10. Let’s get that extra point!',
        actionPrompt: 'What should my immediate next milestone be to turn my admissions dream into reality?',
        actionLabel: 'Get Next Milestone 🚀'
      },
      {
        id: 'joke-overthinking-2am',
        category: 'cheer',
        tagLabel: '💖 Mental Reset',
        tagColor: 'text-pink-300 bg-pink-500/20 border-pink-500/40',
        icon: 'favorite',
        headline: 'Overthinking Tax',
        message: 'If college admissions gave scholarships for overthinking at 2 AM, you’d already have a full-ride. Deep breath, you got this! 🌸',
        actionPrompt: 'Help me stop overthinking and give me 3 reassuring reasons I will be okay in college admissions.',
        actionLabel: 'Calm My Overthinking 🧘'
      },
      {
        id: 'joke-ice-cream-machine',
        category: 'vibe',
        tagLabel: '🍦 Valid Priorities',
        tagColor: 'text-cyan-300 bg-cyan-500/20 border-cyan-500/40',
        icon: 'icecream',
        headline: 'No Judgement Zone',
        message: 'Don’t worry, I won’t judge if you picked a college just because its dining hall has a soft-serve ice cream machine. (Totally valid).',
        actionPrompt: `Tell me some fun, unexpected campus traditions or perks at top universities for ${majorName}!`,
        actionLabel: 'Fun Campus Perks 🍦'
      },
      {
        id: 'joke-legendary-lore',
        category: 'lore',
        tagLabel: '👑 Legendary Lore',
        tagColor: 'text-amber-300 bg-white/[0.03] border-[var(--c-line-strong)]',
        icon: 'military_tech',
        headline: 'The Canonical Timeline',
        message: 'Imagine getting accepted to your dream university because you clicked this bubble today. The lore would be legendary. 🏆',
        actionPrompt: 'What is one bold, memorable move I can make in my application to stand out to admissions officers?',
        actionLabel: 'Drop Legendary Lore 👑'
      },
      {
        id: 'joke-relatives-harvard',
        category: 'roast',
        tagLabel: '😅 Family Sanity',
        tagColor: 'text-rose-300 bg-rose-500/20 border-rose-500/40',
        icon: 'family_restroom',
        headline: 'Zero Pressure, Right?',
        message: 'Your relatives probably already told the whole group chat you’re going to an Ivy League. No pressure or anything! ☕',
        actionPrompt: 'How do I handle family expectations and stress about college admissions gracefully?',
        actionLabel: 'Handle Family Stress 😅'
      },
      {
        id: 'joke-future-latte',
        category: 'vibe',
        tagLabel: '☕ Quad Vibes',
        tagColor: 'text-amber-200 bg-white/[0.03] border-[var(--c-line-strong)]',
        icon: 'local_cafe',
        headline: 'Future You Calling',
        message: `Future ${studentName} on a sunny college campus with an iced latte just called. They said thanks for locking in today! 📞🍂`,
        actionPrompt: 'Paint me a vivid, exciting picture of what my freshman year will feel like when I get accepted!',
        actionLabel: 'Freshman Year Vibes ☕'
      },
      {
        id: 'joke-coffee-officers',
        category: 'humor',
        tagLabel: '☕ Admissions Tea',
        tagColor: 'text-yellow-300 bg-yellow-500/20 border-yellow-500/40',
        icon: 'coffee',
        headline: 'Favorite Cup of the Day',
        message: 'Admissions officers drink 4 cups of coffee before reading applications. Let’s make your profile their favorite cup! ☕🚀',
        actionPrompt: 'How do I make my application feel fresh, energetic, and genuinely fun for an admissions officer to read?',
        actionLabel: 'Make Them Smile 😊'
      },
      {
        id: 'joke-math-checks-out',
        category: 'humor',
        tagLabel: '📈 Rigorous Math',
        tagColor: 'text-blue-300 bg-blue-500/20 border-blue-500/40',
        icon: 'calculate',
        headline: 'Statistical Fact',
        message: 'Fun fact: 100% of students who never hit “Submit” don’t get accepted. We love rigorous math here. Click in! 📈',
        actionPrompt: 'Give me a burst of adrenaline and motivation to tackle my application right now!',
        actionLabel: 'Hype Me Up ⚡'
      },
      {
        id: 'joke-cure-world-essay',
        category: 'cheer',
        tagLabel: '💡 Essay Secret',
        tagColor: 'text-teal-300 bg-teal-500/20 border-teal-500/40',
        icon: 'history_edu',
        headline: 'No World Peace Required',
        message: 'Your college essay doesn’t need to solve all global crises. It just needs to sound like an awesome, thoughtful human wrote it. 📝',
        actionPrompt: 'What makes a personal statement essay deeply memorable without sounding cheesy or forced?',
        actionLabel: 'Essay Secrets 💡'
      },
      {
        id: 'joke-hydration-reminder',
        category: 'cheer',
        tagLabel: '💧 Hydration Check',
        tagColor: 'text-sky-300 bg-sky-500/20 border-sky-500/40',
        icon: 'water_drop',
        headline: 'Wild Concept',
        message: 'A high SAT and GPA are awesome, but have you tried drinking water, unclenching your jaw, and stretching for 30 seconds? 💧🧘',
        actionPrompt: 'Give me a quick 2-minute motivational breathing exercise and an inspiring quote!',
        actionLabel: 'Breathe & Reset 🧘'
      },
      {
        id: 'joke-snack-approved',
        category: 'vibe',
        tagLabel: '🍪 Snack Station',
        tagColor: 'text-orange-300 bg-orange-500/20 border-orange-500/40',
        icon: 'cookie',
        headline: 'Coach Approved',
        message: 'Go grab a cookie or your favorite snack! Then come back and we’ll conquer college admissions one bite at a time. 🍪💪',
        actionPrompt: 'What is the absolute easiest, most painless thing I can improve on my profile right now?',
        actionLabel: 'Painless Quick Win 🍪'
      },
      {
        id: 'joke-rhyme-corner',
        category: 'humor',
        tagLabel: '🎤 Poetry Drop',
        tagColor: 'text-rose-300 bg-rose-500/20 border-rose-500/40',
        icon: 'mic',
        headline: 'Poetry Corner',
        message: 'Roses are red, tuition is pain, click on this button, let’s flex your big brain! 🌹🧠',
        actionPrompt: 'Write me a funny, motivational rap or rhyme about getting into my top choice college!',
        actionLabel: 'Drop Another Rhyme 🎤'
      },
      {
        id: 'joke-blockbuster-energy',
        category: 'hype',
        tagLabel: '🎬 Superhero Arc',
        tagColor: 'text-purple-300 bg-purple-500/20 border-purple-500/40',
        icon: 'movie',
        headline: 'Origin Story',
        message: 'Your application isn’t a boring resume; it’s a superhero origin story. Let’s give it that blockbuster summer energy! 🍿⚡',
        actionPrompt: `How do I frame my unique background and passion for ${majorName} like a compelling hero origin story?`,
        actionLabel: 'My Hero Arc 🎬'
      },
      {
        id: 'joke-ill-do-it-later',
        category: 'roast',
        tagLabel: '🚨 Breaking News',
        tagColor: 'text-rose-300 bg-rose-500/20 border-rose-500/40',
        icon: 'alarm',
        headline: 'Official Bulletin',
        message: '“I’ll do it later” has officially failed peer review as a college admissions strategy. Let’s do 5 minutes now! ⏰',
        actionPrompt: 'Roast my habit of procrastination and give me one fun 5-minute task to do right now!',
        actionLabel: 'Roast My Delay 😂'
      },
      {
        id: 'joke-harvard-voicemail',
        category: 'hype',
        tagLabel: '📞 Incoming Call',
        tagColor: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40',
        icon: 'call',
        headline: 'Missed Call',
        message: 'Top universities called. They didn’t leave a voicemail, but pretty sure they were looking for your application! 👀🎯',
        actionPrompt: `What would top admissions committees find most fascinating about a student studying ${majorName}?`,
        actionLabel: 'Check My Appeal 🎯'
      },
      {
        id: 'joke-more-than-numbers',
        category: 'cheer',
        tagLabel: '🌟 Pure Cheer',
        tagColor: 'text-yellow-300 bg-yellow-500/20 border-yellow-500/40',
        icon: 'straighten',
        headline: 'Gentle Reminder',
        message: 'You are so much more than a collection of grades and test scores. The world needs what YOU uniquely bring to campus! 🌟💖',
        actionPrompt: 'Give me a personalized confidence boost based on my profile and intended major!',
        actionLabel: 'Hype Me Up! 🌟'
      }
    ];
  }, [username, userProfile.name, userProfile.intendedMajor]);

  // Master 60-second Interval Scheduler
  useEffect(() => {
    const isPaused = isOpen || activePrompt.trim().length > 0;
    lastTickRef.current = Date.now();
    if (isPaused) return;

    const intervalTimer = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      nextTipDelayRef.current -= elapsed;
      lastTickRef.current = now;

      if (nextTipDelayRef.current <= 0) {
        // Pick next fun tip without repeating previous one
        const filtered = availableTips.filter((t) => t.id !== previousTipIdRef.current);
        const candidates = filtered.length > 0 ? filtered : availableTips;
        const nextTip = candidates[Math.floor(Math.random() * candidates.length)];

        if (nextTip) {
          previousTipIdRef.current = nextTip.id;
          try { sessionStorage.setItem(LAST_TIP_ID_KEY, nextTip.id); } catch {}
          setActiveTip(nextTip);
          setTimeRemainingMs(PROACTIVE_DISPLAY_DURATION_MS);
          nextTipDelayRef.current = PROACTIVE_INTERVAL_MS;
        }
      }
    }, 1000);

    return () => clearInterval(intervalTimer);
  }, [availableTips, activePrompt, isOpen]);

  // Auto-dismiss countdown with hover pause
  useEffect(() => {
    if (!activeTip) return;

    const tickInterval = 100;
    const countdownTimer = setInterval(() => {
      if (isHovered || isOpen) return; // Freeze timer while hovered or when chat is open

      setTimeRemainingMs((prev) => {
        if (prev <= tickInterval) {
          setActiveTip(null);
          return 0;
        }
        return prev - tickInterval;
      });
    }, tickInterval);

    return () => clearInterval(countdownTimer);
  }, [activeTip, isHovered, isOpen]);

  // Handle Quick Action prompt execution
  const handleTriggerAction = useCallback(
    (tip: ProactiveCoachTip) => {
      setActiveTip(null);
      setIsOpen(true);
      if (tip.actionPrompt) {
        void sendMessage(tip.actionPrompt);
      }
    },
    [sendMessage]
  );

  // If already on the dedicated full-screen coach view, don't show the floating popup
  if (currentScreen === 'coach') {
    return null;
  }

  // Count user/coach back and forth messages
  const userMessageCount = messages.filter((m) => m.sender === 'user').length;
  const coachName = (username || userProfile.name || 'there').trim().split(/\s+/)[0];
  const coachGreeting = `${coachName.charAt(0).toUpperCase()}${coachName.slice(1)}!`;
  const countdownPercent = Math.max(0, Math.min(100, (timeRemainingMs / PROACTIVE_DISPLAY_DURATION_MS) * 100));

  return (
    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex flex-col items-end gap-3 text-left pointer-events-auto">
      {/* Floating Chat Drawer Popover */}
      {isOpen && (
        <div className="glass-modal w-[calc(100vw-2.5rem)] sm:w-[440px] max-h-[min(590px,80vh)] rounded-xl overflow-hidden flex flex-col animate-fade-up">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--c-line)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md border border-[var(--c-line-strong)] flex items-center justify-center text-slate-300">
                <span className="material-symbols-outlined text-[14px]">psychology</span>
              </div>
              <div>
                <h4 className="font-display text-[14px] font-semibold text-white leading-tight">Admissions Coach</h4>
                <p className="text-[13px] text-slate-400 flex items-center gap-1">
                  {isLoading ? 'Thinking & Bantering...' : 'Your Personal College Hype Coach'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('coach');
                }}
                title="Expand to Full Studio"
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/10 text-[12.5px] flex items-center cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">open_in_full</span>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/10 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">close</span>
              </button>
            </div>
          </div>

          {/* Embedded Chat Box */}
          <div className="flex-1 overflow-y-auto bg-[var(--c-bg)]">
            <AdmissionsCoachChat
              userProfile={userProfile}
              analysis={analysis}
            />
          </div>
        </div>
      )}

      {/* Interactive Proactive Fun & Cheerful Speech Bubble */}
      {!isOpen && activeTip && (
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => {
            setActiveTip(null);
            setIsOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setActiveTip(null);
              setIsOpen(true);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Open Admissions AI Coach"
          className="relative hidden sm:block max-w-[320px] rounded-xl bg-[var(--c-surface)] border border-[var(--c-line-strong)] p-4 text-[13px] text-white animate-fade-up cursor-pointer transition-colors hover:border-[var(--c-line-strong)]"
        >
          {/* Pointing Beak directed at the button */}
          <span className="absolute -bottom-1.5 right-6 w-3 h-3 rotate-45 bg-[var(--c-surface)] border-r border-b border-[var(--c-line-strong)]" />

          {/* Close Dismiss Button */}
          <button
            type="button"
            aria-label="Dismiss coach message"
            onClick={(event) => {
              event.stopPropagation();
              setActiveTip(null);
            }}
            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-white text-[16px] leading-none cursor-pointer flex items-center justify-center hover:bg-white/5 transition-colors z-20"
          >
            ×
          </button>

          {/* Card Content */}
          <div className="flex flex-col gap-2 relative z-10">
            {/* Tag Header Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[13px] text-slate-400">{activeTip.tagLabel}</span>
                <span className="text-[13px] text-slate-400">· Hey {coachGreeting}</span>
              </div>

              <span className="text-[12.5px] text-slate-500 font-medium shrink-0 mr-6 tabular-nums">
                {isHovered ? 'Paused ⏸' : `${Math.ceil(timeRemainingMs / 1000)}s`}
              </span>
            </div>

            {/* Headline & Body */}
            <div>
              {activeTip.headline && (
                <div className="font-display text-[15px] font-semibold text-white mb-1">
                  <span>{activeTip.headline}</span>
                </div>
              )}
              <p className="text-[13.5px] text-slate-200 leading-snug">
                {activeTip.message}
              </p>
            </div>

            {/* Interactive Quick-Action Button */}
            <div className="mt-1 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTriggerAction(activeTip);
                }}
                className="glass-btn-secondary px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer"
              >
                {activeTip.actionLabel}
              </button>

              <span className="text-[13px] text-slate-400 flex items-center gap-0.5">
                <span>Chat</span>
                <span className="material-symbols-outlined text-[12.5px]">arrow_forward</span>
              </span>
            </div>
          </div>

          {/* Slim Auto-dismiss Countdown Progress Bar */}
          <div className="absolute bottom-0 left-3 right-3 h-px bg-[var(--c-line)] overflow-hidden">
            <div
              className="h-full bg-slate-400 transition-all duration-100 ease-linear"
              style={{ width: `${countdownPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Floating Trigger Pill with Status Beacon */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2 pl-3 pr-3.5 py-2 rounded-full bg-[var(--c-surface)] text-white font-medium text-[13px] border border-[var(--c-line-strong)] hover:border-[var(--c-line-strong)] shadow-[0_8px_24px_-8px_rgba(22,24,29,0.12)] transition-colors cursor-pointer"
          title="AI Admissions Coach - Click to chat & get cheered up!"
          aria-label="Open admissions coach"
        >
          <div className="relative flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px] text-slate-300">
              psychology
            </span>
            {isLoading && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[var(--c-accent)] rounded-full animate-pulse"></span>
            )}
          </div>

          <span className="hidden sm:inline">
            Admission coach
          </span>

          {userMessageCount > 0 && !isLoading && (
            <span className="text-slate-400 text-[13px] tabular-nums">
              {userMessageCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
};
