import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "../types/auth";
import { API_BASE_URL } from "../lib/api";
import {
  ensureFirebaseAuth,
  getCurrentUser,
  getFirebaseConfig,
  isFirebaseConfigured,
  isValidFirebaseConfig,
  saveFirebaseConfig,
  setRuntimeFirebaseConfig,
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleDemo,
  signOut,
  signUpWithEmail,
  subscribeToAuthChanges,
  type FirebaseWebConfig,
} from "../lib/firebaseAuth";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  firebaseConfig: FirebaseWebConfig;
  saveAndInitFirebase: (config: FirebaseWebConfig) => Promise<void>;
  signInWithGoogle: (customConfig?: FirebaseWebConfig) => Promise<{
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
  const [firebaseConfig, setFirebaseConfigState] = useState<FirebaseWebConfig>(() =>
    getFirebaseConfig()
  );

  const firebaseReady = isValidFirebaseConfig(firebaseConfig);

  useEffect(() => {
    let mounted = true;

    getCurrentUser().then((currentUser) => {
      if (mounted) {
        setUser(currentUser);
        setLoading(false);
      }
    });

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

  // Optional hydration from backend env vars if not already configured locally
  useEffect(() => {
    if (firebaseReady) return;
    let active = true;
    fetch(`${API_BASE_URL}/api/auth/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        const remote = data?.firebase_config as Partial<FirebaseWebConfig> | undefined;
        if (active && remote && isValidFirebaseConfig(remote)) {
          setRuntimeFirebaseConfig(remote);
          const merged = getFirebaseConfig();
          setFirebaseConfigState(merged);
          await ensureFirebaseAuth(merged);
        }
      })
      .catch(() => {
        // Backend offline; ignore
      });
    return () => {
      active = false;
    };
  }, [firebaseReady]);

  const saveAndInitFirebase = async (config: FirebaseWebConfig) => {
    saveFirebaseConfig(config);
    const updated = getFirebaseConfig();
    setFirebaseConfigState(updated);
    await ensureFirebaseAuth(updated);
  };

  const handleSignInWithGoogle = async (customConfig?: FirebaseWebConfig) => {
    setLoading(true);
    const result = await signInWithGoogle(customConfig);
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
        isFirebaseConfigured: firebaseReady || isFirebaseConfigured(),
        firebaseConfig,
        saveAndInitFirebase,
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
