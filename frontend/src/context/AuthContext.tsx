import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "../types/auth";
import { API_BASE_URL } from "../lib/api";
import { setRuntimeGoogleClientId } from "../lib/googleAuth";
import {
  getCurrentUser,
  isSupabaseConfigured,
  getGoogleClientId,
  setGoogleClientId,
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleDemo,
  signOut,
  signUpWithEmail,
  subscribeToAuthChanges,
} from "../lib/supabase";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isSupabaseConfigured: boolean;
  isGoogleConfigured: boolean;
  googleClientId: string;
  saveGoogleClientId: (clientId: string) => void;
  signInWithGoogle: (customClientId?: string) => Promise<{
    user?: AuthUser;
    error?: string;
    needsSetup?: boolean;
  }>;
  signInWithGoogleDemo: () => { user: AuthUser };
  signUpWithEmail: (
    email: string,
    password: string,
    name: string
  ) => Promise<{ user?: AuthUser; error?: string }>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ user?: AuthUser; error?: string }>;
  logout: () => Promise<void>;
  isAuthModalOpen: boolean;
  authModalMode: "signin" | "signup";
  openAuthModal: (mode?: "signin" | "signup") => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");

  useEffect(() => {
    let mounted = true;

    // Load initial user
    getCurrentUser().then((currentUser) => {
      if (mounted) {
        setUser(currentUser);
        setLoading(false);
      }
    });

    // Listen to auth changes
    const unsubscribe = subscribeToAuthChanges((updatedUser) => {
      if (mounted) {
        setUser(updatedUser);
        setLoading(false);
        if (updatedUser) {
          setIsAuthModalOpen(false);
        }
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const [googleClientId, setGoogleClientIdState] = useState<string>(getGoogleClientId());
  const isGoogleConfigured = isSupabaseConfigured || Boolean(googleClientId);

  // Hydrate runtime Google Client ID from backend env if not baked at build time
  useEffect(() => {
    if (googleClientId) return;
    let active = true;
    fetch(`${API_BASE_URL}/api/auth/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const remoteId = typeof data?.google_client_id === "string" ? data.google_client_id.trim() : "";
        if (active && remoteId) {
          setRuntimeGoogleClientId(remoteId);
          setGoogleClientIdState(remoteId);
        }
      })
      .catch(() => {
        // Backend offline; ignore
      });
    return () => {
      active = false;
    };
  }, [googleClientId]);

  const saveGoogleClientId = (id: string) => {
    setGoogleClientId(id);
    setGoogleClientIdState(id.trim());
  };

  const handleSignInWithGoogle = async (customClientId?: string) => {
    setLoading(true);
    const result = await signInWithGoogle(customClientId);
    setLoading(false);
    return result;
  };

  const handleSignInWithGoogleDemo = () => {
    return signInWithGoogleDemo();
  };

  const handleSignUpWithEmail = async (
    email: string,
    password: string,
    name: string
  ) => {
    setLoading(true);
    const result = await signUpWithEmail(email, password, name);
    setLoading(false);
    return result;
  };

  const handleSignInWithEmail = async (email: string, password: string) => {
    setLoading(true);
    const result = await signInWithEmail(email, password);
    setLoading(false);
    return result;
  };

  const handleLogout = async () => {
    setLoading(true);
    await signOut();
    setUser(null);
    setLoading(false);
  };

  const openAuthModal = (mode: "signin" | "signup" = "signin") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseConfigured,
        isGoogleConfigured,
        googleClientId,
        saveGoogleClientId,
        signInWithGoogle: handleSignInWithGoogle,
        signInWithGoogleDemo: handleSignInWithGoogleDemo,
        signUpWithEmail: handleSignUpWithEmail,
        signInWithEmail: handleSignInWithEmail,
        logout: handleLogout,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
