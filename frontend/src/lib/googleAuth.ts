import type { AuthUser } from "../types/auth";

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: any) => void;
            prompt?: string;
          }) => GoogleTokenClient;
        };
        id: any;
      };
    };
  }
}

export interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
  error_uri?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
}

export interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

export interface GoogleUserProfile {
  sub: string;
  name: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email: string;
  email_verified?: boolean;
}

const STORAGE_KEY_CLIENT_ID = "learnos_google_client_id";
const DEMO_USER_KEY = "learnos_auth_user";
let runtimeGoogleClientId = "";

export function setRuntimeGoogleClientId(clientId: string): void {
  runtimeGoogleClientId = clientId.trim();
}

/**
 * Get active Google OAuth Client ID (from Vite env, runtime backend config, or localStorage)
 */
export function getGoogleClientId(): string {
  const envId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  if (envId && envId !== "your-google-client-id.apps.googleusercontent.com") {
    return envId;
  }
  const localId = localStorage.getItem(STORAGE_KEY_CLIENT_ID)?.trim();
  if (localId) return localId;
  if (runtimeGoogleClientId) return runtimeGoogleClientId;
  return "";
}

/**
 * Save Google OAuth Client ID into localStorage for persistent browser sessions
 */
export function setGoogleClientId(clientId: string): void {
  const clean = clientId.trim();
  if (clean) {
    localStorage.setItem(STORAGE_KEY_CLIENT_ID, clean);
  } else {
    localStorage.removeItem(STORAGE_KEY_CLIENT_ID);
  }
}

/**
 * Check if real Google Authentication is ready to use
 */
export function isGoogleAuthConfigured(): boolean {
  return Boolean(getGoogleClientId());
}

/**
 * Ensure Google Identity Services script is loaded and ready
 */
export async function ensureGoogleScriptLoaded(): Promise<boolean> {
  if (window.google?.accounts?.oauth2) return true;

  // Check if script tag is already in DOM
  let script = document.querySelector('script[src*="accounts.google.com/gsi/client"]') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  // Poll for availability with a timeout of 6 seconds
  const start = Date.now();
  while (Date.now() - start < 6000) {
    if (window.google?.accounts?.oauth2) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return Boolean(window.google?.accounts?.oauth2);
}

/**
 * Launch the official Google OAuth Sign-In popup window and retrieve original profile details.
 */
export async function signInWithGoogleOAuth(
  customClientId?: string,
  onUserAuthenticated?: (user: AuthUser) => void
): Promise<{ user?: AuthUser; error?: string; needsSetup?: boolean }> {
  const clientId = (customClientId || getGoogleClientId()).trim();

  if (!clientId) {
    return {
      needsSetup: true,
      error: "Google OAuth Client ID is required to connect to real Google accounts.",
    };
  }

  const loaded = await ensureGoogleScriptLoaded();
  if (!loaded || !window.google?.accounts?.oauth2) {
    return {
      error: "Unable to load Google Authentication library. Please check your internet connection.",
    };
  }

  return new Promise((resolve) => {
    try {
      const client = window.google!.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email openid",
        prompt: "select_account",
        callback: async (tokenResponse: GoogleTokenResponse) => {
          if (tokenResponse.error) {
            resolve({
              error: tokenResponse.error_description || `Google Sign-In error: ${tokenResponse.error}`,
            });
            return;
          }

          if (!tokenResponse.access_token) {
            resolve({ error: "No access token received from Google." });
            return;
          }

          try {
            // Fetch real user profile from Google's UserInfo API
            const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: {
                Authorization: `Bearer ${tokenResponse.access_token}`,
              },
            });

            if (!response.ok) {
              throw new Error(`Google UserInfo API returned ${response.status}`);
            }

            const profile: GoogleUserProfile = await response.json();

            const realUser: AuthUser = {
              id: profile.sub,
              email: profile.email,
              name: profile.name || profile.given_name || profile.email.split("@")[0],
              avatarUrl: profile.picture,
              provider: "google",
              createdAt: new Date().toISOString(),
            };

            // Persist session
            localStorage.setItem(DEMO_USER_KEY, JSON.stringify(realUser));
            if (onUserAuthenticated) {
              onUserAuthenticated(realUser);
            }

            resolve({ user: realUser });
          } catch (err: any) {
            resolve({
              error: err.message || "Failed to retrieve Google profile information.",
            });
          }
        },
        error_callback: (err: any) => {
          resolve({
            error: err?.message || "Google Authentication window was closed or failed.",
          });
        },
      });

      // Launch the real Google Account picker popup
      client.requestAccessToken({ prompt: "select_account" });
    } catch (err: any) {
      resolve({
        error: err.message || "Failed to initialize Google Sign-In client.",
      });
    }
  });
}

