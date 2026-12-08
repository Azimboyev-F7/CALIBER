import React, { useState } from 'react';
import { ActiveScreen, AuthUser } from '../types';
import {
  signInWithEmail,
  signUpWithEmail,
  resetPassword,
  isSupabaseConfigured,
  DEMO_USER
} from '../lib/supabaseClient';
import { TERMS_VERSION } from './TermsView';
import { nameFromEmail } from '../utils/nameFromEmail';
import { AuthField } from './ui/AuthField';
import { GoogleButton } from './ui/GoogleButton';
import letterImg from '../assets/scenes/letter.jpg';

interface AuthViewProps {
  onNavigate: (screen: ActiveScreen) => void;
  currentUser: AuthUser | null;
  onUserChange: (user: AuthUser | null, targetScreen?: ActiveScreen) => void;
  pendingScreen?: ActiveScreen | null;
}

const SCREEN_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  builder: 'Profile Assessment',
  activities: 'Activities & Honors Evaluator',
  results: 'Spike Diagnostic Report',
  coach: 'Admission Coach',
  settings: 'Settings'
};

export const AuthView: React.FC<AuthViewProps> = ({
  onNavigate,
  currentUser,
  onUserChange,
  pendingScreen
}) => {
  // Someone heading to the profile builder is almost certainly new.
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>(pendingScreen === 'builder' ? 'signup' : 'signin');
  // One value for both forms, so nothing typed is lost when switching.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (mode: 'signin' | 'signup' | 'forgot') => {
    setAuthMode(mode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setPassword('');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const loginInput = email.trim();

    if (!loginInput || !password) {
      setErrorMsg('Please enter your username or email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const { user, error } = await signInWithEmail(loginInput, password);
      if (error) {
        setErrorMsg(error);
      } else if (user) {
        const targetScreen = (pendingScreen && pendingScreen !== 'landing' && pendingScreen !== 'auth') ? pendingScreen : 'dashboard';
        const screenTitle = SCREEN_TITLES[targetScreen] || 'Dashboard';
        setSuccessMsg(`Successfully signed in! Opening ${screenTitle}...`);
        onUserChange(user, targetScreen);
        setTimeout(() => {
          onNavigate(targetScreen);
        }, 250);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg('Please provide an email and password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (!acceptedTerms) {
      setErrorMsg('You must accept the Terms of Service to create an account.');
      return;
    }

    setIsLoading(true);
    try {
      const { user, error } = await signUpWithEmail(email, password, {
        name: nameFromEmail(email),
        termsVersion: TERMS_VERSION
      });

      if (error) {
        setErrorMsg(error);
      } else if (user) {
        const targetScreen = (pendingScreen && pendingScreen !== 'landing' && pendingScreen !== 'auth') ? pendingScreen : 'dashboard';
        const screenTitle = SCREEN_TITLES[targetScreen] || 'Dashboard';
        setSuccessMsg(`Account created successfully! Directing to ${screenTitle}...`);
        onUserChange(user, targetScreen);
        setTimeout(() => {
          onNavigate(targetScreen);
        }, 250);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email) {
      setErrorMsg('Please provide the email associated with your account.');
      return;
    }

    setIsLoading(true);
    try {
      const { success, error } = await resetPassword(email);
      if (error) {
        setErrorMsg(error);
      } else if (success) {
        setSuccessMsg('Check your email for a secure password reset link.');

      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = () => {
    const targetScreen = (pendingScreen && pendingScreen !== 'landing' && pendingScreen !== 'auth') ? pendingScreen : 'dashboard';
    onUserChange(DEMO_USER, targetScreen);
    onNavigate(targetScreen);
  };

  const submitClass = 'w-full glass-btn-primary py-3.5 font-semibold text-[16px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50';
  const linkClass = 'text-[14px] text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer';

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-4">
      <div className="w-full max-w-[1040px] grid lg:grid-cols-[1.05fr_1fr] overflow-hidden rounded-[1.75rem] border border-[var(--c-line)] bg-[var(--c-surface)]">
        <div className="relative h-40 lg:h-auto lg:min-h-[640px]">
          <img src={letterImg} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '45% 30%' }} />
        </div>

        <div className="relative p-6 sm:p-10 lg:p-12 flex flex-col justify-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            aria-label="Return to home"
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-[var(--c-surface-2)] cursor-pointer flex"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>

          <div>
            <h2 className="title-card text-[34px] md:text-[44px] text-white pr-8">
              {authMode === 'signin' && 'Welcome back'}
              {authMode === 'signup' && 'Get started'}
              {authMode === 'forgot' && 'Reset password'}
            </h2>
            <p className="mt-3 text-[15px] text-slate-300">
              {authMode === 'signin' && 'Sign in to see your admissions read.'}
              {authMode === 'signup' && 'Just an email and a password. The rest can wait.'}
              {authMode === 'forgot' && 'We will email you a link to set a new one.'}
            </p>
          </div>

          {pendingScreen && !['landing', 'auth', 'dashboard'].includes(pendingScreen) && (
            <p className="text-[14px] text-slate-300 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>
              <span>Needed to open <strong className="text-white">{SCREEN_TITLES[pendingScreen] || pendingScreen}</strong>.</span>
            </p>
          )}

          {errorMsg && (
            <p role="alert" className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[14px]">{errorMsg}</p>
          )}
          {successMsg && (
            <p role="status" className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[14px]">{successMsg}</p>
          )}

          {authMode !== 'forgot' && (
            <GoogleButton
              returnTo={pendingScreen && pendingScreen !== 'landing' && pendingScreen !== 'auth' ? pendingScreen : 'dashboard'}
              onError={setErrorMsg}
            />
          )}

          {authMode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <AuthField id="signin-identifier-input" label="Email or username" type="text" autoComplete="username" autoFocus value={email} onChange={setEmail} />
              <AuthField id="signin-password-input" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
              <button id="submit-signin-btn" type="submit" disabled={isLoading} className={submitClass}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
              <div className="flex flex-wrap justify-between gap-3">
                <button type="button" onClick={() => switchMode('signup')} className={linkClass}>New here? Create an account</button>
                <button type="button" onClick={() => switchMode('forgot')} className={linkClass}>Forgot password?</button>
              </div>
            </form>
          )}

          {authMode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <AuthField id="signup-email-input" label="Email" type="email" autoComplete="email" autoFocus value={email} onChange={setEmail} />
              <AuthField id="signup-password-input" label="Password" type="password" autoComplete="new-password" hint="At least 6 characters." value={password} onChange={setPassword} />
              <label className="flex items-start gap-2.5 text-[13px] text-slate-300 cursor-pointer">
                <input
                  id="signup-terms-checkbox"
                  type="checkbox"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-500"
                />
                <span>
                  I agree to the{' '}
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-white">
                    Terms of Service
                  </a>
                  , including the anonymous use of my profile data for research.
                </span>
              </label>
              <button id="submit-signup-btn" type="submit" disabled={isLoading} className={submitClass}>
                {isLoading ? 'Creating account...' : 'Create Free Account'}
              </button>
              <button type="button" onClick={() => switchMode('signin')} className={linkClass}>Already have an account? Sign in</button>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <AuthField id="forgot-email-input" label="Email" type="email" autoComplete="email" autoFocus value={email} onChange={setEmail} />
              <button type="submit" disabled={isLoading} className={submitClass}>
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button type="button" onClick={() => switchMode('signin')} className={linkClass}>Back to sign in</button>
            </form>
          )}

          <div className="border-t border-[var(--c-line)] pt-4">
            <button id="demo-login-btn" type="button" onClick={handleQuickDemoLogin} className="w-full glass-btn-secondary py-3 font-medium text-[15px] cursor-pointer">
              Continue with Demo Student Profile
            </button>
            {!isSupabaseConfigured() && (
              <p className="mt-3 text-center text-[13px] text-amber-300">Offline mode: accounts are saved on this device only.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
