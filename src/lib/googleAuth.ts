import { ActiveScreen } from '../types';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

const RETURN_KEY = 'caliber_oauth_return';

/** Reads the project's public auth settings, so the button never appears before Google is switched on. */
export const isGoogleSignInEnabled = async (): Promise<boolean> => {
  if (!isSupabaseConfigured()) return false;
  try {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY as string },
    });
    return response.ok && (await response.json())?.external?.google === true;
  } catch {
    return false;
  }
};

/** Leaves the page for Google. Resolves to an error message, or null when the redirect has started. */
export const signInWithGoogle = async (returnTo: ActiveScreen): Promise<string | null> => {
  const supabase = getSupabaseClient();
  if (!supabase) return 'Google sign-in is unavailable. Please try again later.';
  sessionStorage.setItem(RETURN_KEY, returnTo);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (!error) return null;
  sessionStorage.removeItem(RETURN_KEY);
  return error.message;
};

/** The screen to open after coming back from Google. Returns it once. */
export const takeOAuthReturn = (): ActiveScreen | null => {
  try {
    const screen = sessionStorage.getItem(RETURN_KEY) as ActiveScreen | null;
    sessionStorage.removeItem(RETURN_KEY);
    return screen;
  } catch {
    return null;
  }
};
