import { GoogleAuthProvider, type AuthCredential } from 'firebase/auth';

const clientId = '364645965860-j2m30laq1notojgupjhqmuchq60q5n3p.apps.googleusercontent.com';
const redirectScheme = 'com.googleusercontent.apps.364645965860-j2m30laq1notojgupjhqmuchq60q5n3p';
const redirectUri = `${redirectScheme}:/oauth2redirect`;
const pendingOAuthStorageKey = 'google-mobile-oauth-pending';

interface PendingOAuth {
  state: string;
  codeVerifier: string;
}

interface GoogleTokenResponse {
  id_token?: string;
  access_token?: string;
  error?: string;
  error_description?: string;
}

export function isTauriMobile(): boolean {
  if (typeof window === 'undefined') return false;

  const tauriWindow = window as Window & { __TAURI_INTERNALS__?: unknown };
  return Boolean(tauriWindow.__TAURI_INTERNALS__)
    && /Android|iPhone|iPad/i.test(window.navigator.userAgent);
}

function base64UrlEncode(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function createRandomToken(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

function readPendingOAuth(): PendingOAuth | null {
  const stored = window.localStorage.getItem(pendingOAuthStorageKey);
  if (!stored) return null;

  try {
    const pending = JSON.parse(stored) as Partial<PendingOAuth>;
    if (typeof pending.state === 'string' && typeof pending.codeVerifier === 'string') {
      return { state: pending.state, codeVerifier: pending.codeVerifier };
    }
  } catch (error) {
    console.warn('Discarding invalid saved Google OAuth state.', error);
  }

  window.localStorage.removeItem(pendingOAuthStorageKey);
  return null;
}

export async function startMobileGoogleOAuth(): Promise<void> {
  const codeVerifier = createRandomToken(32);
  const state = createRandomToken(16);
  const challengeBytes = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(codeVerifier),
  );
  const codeChallenge = base64UrlEncode(new Uint8Array(challengeBytes));

  window.localStorage.setItem(
    pendingOAuthStorageKey,
    JSON.stringify({ state, codeVerifier } satisfies PendingOAuth),
  );

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'email profile openid',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  }).toString();

  try {
    const { openUrl } = await import('@tauri-apps/plugin-opener');
    await openUrl(authUrl.toString());
  } catch (error) {
    window.localStorage.removeItem(pendingOAuthStorageKey);
    throw error;
  }
}

export async function listenForMobileGoogleOAuth(
  onCredential: (credential: AuthCredential) => Promise<void>,
): Promise<() => void> {
  const { getCurrent, onOpenUrl } = await import('@tauri-apps/plugin-deep-link');
  let processingCallback = false;

  const handleUrls = async (urls: string[]) => {
    if (processingCallback) return;

    for (const url of urls) {
      let callbackUrl: URL;
      try {
        callbackUrl = new URL(url);
      } catch {
        continue;
      }

      if (callbackUrl.protocol !== `${redirectScheme}:` || callbackUrl.pathname !== '/oauth2redirect') {
        continue;
      }

      const pending = readPendingOAuth();
      const returnedState = callbackUrl.searchParams.get('state');
      if (!pending || returnedState !== pending.state) continue;

      processingCallback = true;
      window.localStorage.removeItem(pendingOAuthStorageKey);

      try {
        const code = callbackUrl.searchParams.get('code');
        if (!code) {
          console.error(
            'Google authorization did not return a code.',
            callbackUrl.searchParams.get('error_description')
              || callbackUrl.searchParams.get('error')
              || 'No error details were provided.',
          );
          return;
        }

        const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            code,
            code_verifier: pending.codeVerifier,
            grant_type: 'authorization_code',
            redirect_uri: redirectUri,
          }).toString(),
        });
        const tokens = await tokenResponse.json() as GoogleTokenResponse;
        if (!tokenResponse.ok) {
          console.error(
            'Google token exchange failed.',
            tokens.error_description || tokens.error || 'No error details were provided.',
          );
          return;
        }
        if (!tokens.id_token) {
          console.error('Google token response did not include an ID token.');
          return;
        }

        await onCredential(
          GoogleAuthProvider.credential(tokens.id_token, tokens.access_token ?? null),
        );
        return;
      } catch (error) {
        console.error('Failed to handle Google OAuth callback.', error);
      } finally {
        processingCallback = false;
      }
    }
  };

  const unlisten = await onOpenUrl(handleUrls);
  try {
    const currentUrls = await getCurrent();
    if (currentUrls) await handleUrls(currentUrls);
  } catch (error) {
    unlisten();
    throw error;
  }

  return unlisten;
}
