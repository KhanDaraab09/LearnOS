import { createClient, type SupabaseClient, type User as SupabaseUser } from "@supabase/supabase-js";
import type { AuthUser } from "../types/auth";
import {
  signInWithGoogleOAuth,
  isGoogleAuthConfigured,
  getGoogleClientId,
  setGoogleClientId,
} from "./googleAuth";

export { isGoogleAuthConfigured, getGoogleClientId, setGoogleClientId };

// Environment variables from Vite (.env or system)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

// Check if credentials are valid and not default placeholders
export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith("https://") &&
  !supabaseUrl.includes("your-project") &&
  !supabaseAnonKey.includes("your-supabase-anon-key")
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Storage keys for demo/local persistence
const DEMO_USER_KEY = "learnos_auth_user";
const DEMO_USERS_DB_KEY = "learnos_registered_users";

function mapSupabaseUser(user: SupabaseUser): AuthUser {
  const metadata = user.user_metadata || {};
  return {
    id: user.id,
    email: user.email || "",
    name:
      metadata.full_name ||
      metadata.name ||
      user.email?.split("@")[0] ||
      "Learner",
    avatarUrl:
      metadata.avatar_url ||
      metadata.picture ||
      undefined,
    provider: (user.app_metadata?.provider as "google" | "email") || "email",
    createdAt: user.created_at,
  };
}

// Event listeners for auth state changes (used by both real Supabase & demo mode)
type AuthCallback = (user: AuthUser | null) => void;
const listeners = new Set<AuthCallback>();

function notifyListeners(user: AuthUser | null) {
  listeners.forEach((callback) => callback(user));
}

// Initialize Supabase auth listener if configured
if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      const user = mapSupabaseUser(session.user);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
      notifyListeners(user);
    } else {
      localStorage.removeItem(DEMO_USER_KEY);
      notifyListeners(null);
    }
  });
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  if (supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        return mapSupabaseUser(session.user);
      }
    } catch (err) {
      console.warn("Error fetching Supabase session:", err);
    }
  }

  // Fallback to local storage (for demo mode or offline)
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage parse errors
  }
  return null;
}

/**
 * Sign In with Google OAuth (supports both real Google Identity Services and Supabase OAuth)
 */
export async function signInWithGoogle(customClientId?: string): Promise<{
  user?: AuthUser;
  error?: string;
  needsSetup?: boolean;
}> {
  // Option 1: Live Supabase Auth
  if (supabase) {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      if (error) return { error: error.message };
      return {};
    } catch (err: any) {
      return { error: err.message || "Failed to initiate Google Sign In" };
    }
  }

  // Option 2: Real Google Identity Services (GIS) OAuth
  if (customClientId || isGoogleAuthConfigured()) {
    return await signInWithGoogleOAuth(customClientId, notifyListeners);
  }

  // Option 3: Prompt for Google OAuth Client ID setup so user can sign in with original details
  return {
    needsSetup: true,
    error: "Google OAuth Client ID is required to sign in with your real Google account.",
  };
}

/**
 * Dev / Demo Fallback: Explicitly generates an authentic demo Google user
 */
export function signInWithGoogleDemo(): { user: AuthUser } {
  const demoGoogleUser: AuthUser = {
    id: `google-user-${Date.now()}`,
    email: "alex.learnos@gmail.com",
    name: "Alex Rivera",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    provider: "google",
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoGoogleUser));
  notifyListeners(demoGoogleUser);
  return { user: demoGoogleUser };
}

/**
 * Create Account / Sign Up with Email and Password
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  name: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  if (!cleanEmail || !password) {
    return { error: "Email and password are required" };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });

      if (error) return { error: error.message };

      if (data.user) {
        const user = mapSupabaseUser(data.user);
        if (data.session) {
          localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
          notifyListeners(user);
        }
        return { user };
      }
      return { error: "Could not create user" };
    } catch (err: any) {
      return { error: err.message || "Failed to sign up" };
    }
  }

  // Demo Fallback: Save to local user table
  try {
    const rawUsers = localStorage.getItem(DEMO_USERS_DB_KEY);
    const users: Array<{ email: string; pass: string; name: string; id: string }> = rawUsers ? JSON.parse(rawUsers) : [];

    if (users.some((u) => u.email === cleanEmail)) {
      return { error: "An account with this email already exists. Please sign in." };
    }

    const newId = `user-${Date.now()}`;
    users.push({ email: cleanEmail, pass: password, name: cleanName || cleanEmail.split("@")[0], id: newId });
    localStorage.setItem(DEMO_USERS_DB_KEY, JSON.stringify(users));

    const newUser: AuthUser = {
      id: newId,
      email: cleanEmail,
      name: cleanName || cleanEmail.split("@")[0],
      provider: "email",
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(newUser));
    notifyListeners(newUser);
    return { user: newUser };
  } catch {
    return { error: "Failed to create local account" };
  }
}

/**
 * Sign In with Email and Password
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !password) {
    return { error: "Email and password are required" };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) return { error: error.message };

      if (data.user) {
        const user = mapSupabaseUser(data.user);
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
        notifyListeners(user);
        return { user };
      }
      return { error: "Failed to sign in" };
    } catch (err: any) {
      return { error: err.message || "Sign in failed" };
    }
  }

  // Demo Fallback: Check local registered users or accept valid format
  try {
    const rawUsers = localStorage.getItem(DEMO_USERS_DB_KEY);
    const users: Array<{ email: string; pass: string; name: string; id: string }> = rawUsers ? JSON.parse(rawUsers) : [];

    const existing = users.find((u) => u.email === cleanEmail);
    if (existing) {
      if (existing.pass !== password) {
        return { error: "Incorrect password. Please try again." };
      }
      const authUser: AuthUser = {
        id: existing.id,
        email: existing.email,
        name: existing.name,
        provider: "email",
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(authUser));
      notifyListeners(authUser);
      return { user: authUser };
    }

    // If no prior local user with this email, create and sign in smoothly
    const createdUser: AuthUser = {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      name: cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      provider: "email",
      createdAt: new Date().toISOString(),
    };
    users.push({ email: cleanEmail, pass: password, name: createdUser.name, id: createdUser.id });
    localStorage.setItem(DEMO_USERS_DB_KEY, JSON.stringify(users));
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(createdUser));
    notifyListeners(createdUser);
    return { user: createdUser };
  } catch {
    return { error: "Authentication failed" };
  }
}

/**
 * Sign Out
 */
export async function signOut(): Promise<void> {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Supabase sign out error:", err);
    }
  }

  localStorage.removeItem(DEMO_USER_KEY);
  notifyListeners(null);
}

/**
 * Subscribe to auth changes
 */
export function subscribeToAuthChanges(callback: AuthCallback): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
