import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ signInWithOAuth: vi.fn() }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth }) }));
import { isGoogleSignInEnabled, signInWithGoogle, takeOAuthReturn } from '../src/lib/googleAuth';

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  auth.signInWithOAuth.mockReset().mockResolvedValue({ error: null });
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public-test-key');
  vi.stubGlobal('window', { location: { origin: 'https://caliber.example' } });
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
});

const settings = (body: unknown, ok = true) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }));

describe('Google sign-in', () => {
  it('is offered only when the project has Google switched on', async () => {
    settings({ external: { google: true } });
    expect(await isGoogleSignInEnabled()).toBe(true);
    settings({ external: { google: false } });
    expect(await isGoogleSignInEnabled()).toBe(false);
  });

  it('stays hidden when the settings cannot be read', async () => {
    settings({}, false);
    expect(await isGoogleSignInEnabled()).toBe(false);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await isGoogleSignInEnabled()).toBe(false);
  });

  it('redirects back to this site and remembers where the student was going, once', async () => {
    expect(await signInWithGoogle('results')).toBeNull();
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://caliber.example' },
    });
    expect(takeOAuthReturn()).toBe('results');
    expect(takeOAuthReturn()).toBeNull();
  });

  it('reports a failure and forgets the destination', async () => {
    auth.signInWithOAuth.mockResolvedValue({ error: { message: 'Provider is not enabled' } });
    expect(await signInWithGoogle('results')).toBe('Provider is not enabled');
    expect(takeOAuthReturn()).toBeNull();
  });
});
