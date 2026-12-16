import {
  deleteApp,
  getApps,
  initializeApp,
  type FirebaseApp,
} from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile,
  type Auth,
  type Unsubscribe,
  type User as FirebaseUser,
} from "firebase/auth";
import type { AuthUser } from "../types/auth";

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

const STORAGE_KEY_FIREBASE_CONFIG = "learnos_firebase_config";
const DEMO_USER_KEY = "learnos_auth_user";
const DEMO_USERS_DB_KEY = "learnos_registered_users";
const FIREBASE_APP_NAME = "learnos-auth";

let runtimeFirebaseConfig: Partial<FirebaseWebConfig> = {};
let activeConfigSignature = "";
let activeApp: FirebaseApp | null = null;
let activeAuth: Auth | null = null;
let firebaseUnsubscribe: Unsubscribe | null = null;

type AuthCallback = (user: AuthUser | null) => void;
const listeners = new Set<AuthCallback>();

function notifyListeners(user: AuthUser | null) {
  listeners.forEach((callback) => callback(user));
}

function isPlaceholder(val?: string): boolean {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return (
    !trimmed ||
    trimmed.includes("your-") ||
    trimmed.includes("placeholder") ||
    trimmed.includes("example")
  );
}

export function setRuntimeFirebaseConfig(config: Partial<FirebaseWebConfig>): void {
  runtimeFirebaseConfig = {
    apiKey: config.apiKey?.trim() || "",
    authDomain: config.authDomain?.trim() || "",
    projectId: config.projectId?.trim() || "",
    storageBucket: config.storageBucket?.trim() || "",
    messagingSenderId: config.messagingSenderId?.trim() || "",
    appId: config.appId?.trim() || "",
  };
}

export function getFirebaseConfig(): FirebaseWebConfig {
  let local: Partial<FirebaseWebConfig> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FIREBASE_CONFIG);
    if (raw) {
      local = JSON.parse(raw) as Partial<FirebaseWebConfig>;
    }
  } catch {
    local = {};
  }

  const pick = (envVal: unknown, localVal?: string, runtimeVal?: string) => {
    const e = typeof envVal === "string" ? envVal.trim() : "";
    if (!isPlaceholder(e)) return e;
    if (!isPlaceholder(localVal)) return localVal!.trim();
    if (!isPlaceholder(runtimeVal)) return runtimeVal!.trim();
    return "";
  };

  return {
    apiKey: pick(import.meta.env.VITE_FIREBASE_API_KEY, local.apiKey, runtimeFirebaseConfig.apiKey),
    authDomain: pick(
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      local.authDomain,
      runtimeFirebaseConfig.authDomain
    ),
    projectId: pick(
      import.meta.env.VITE_FIREBASE_PROJECT_ID,
      local.projectId,
      runtimeFirebaseConfig.projectId
    ),
    storageBucket: pick(
      import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      local.storageBucket,
      runtimeFirebaseConfig.storageBucket
    ),
    messagingSenderId: pick(
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      local.messagingSenderId,
      runtimeFirebaseConfig.messagingSenderId
    ),
    appId: pick(import.meta.env.VITE_FIREBASE_APP_ID, local.appId, runtimeFirebaseConfig.appId),
  };
}

export function isValidFirebaseConfig(cfg: Partial<FirebaseWebConfig>): cfg is FirebaseWebConfig {
  return Boolean(
    !isPlaceholder(cfg.apiKey) &&
      !isPlaceholder(cfg.authDomain) &&
      !isPlaceholder(cfg.projectId) &&
      !isPlaceholder(cfg.appId)
  );
}

export function isFirebaseConfigured(): boolean {
  return isValidFirebaseConfig(getFirebaseConfig());
}

export function saveFirebaseConfig(config: FirebaseWebConfig): void {
  const cleaned: FirebaseWebConfig = {
    apiKey: config.apiKey.trim(),
    authDomain: config.authDomain.trim(),
    projectId: config.projectId.trim(),
    storageBucket: config.storageBucket?.trim() || "",
    messagingSenderId: config.messagingSenderId?.trim() || "",
    appId: config.appId.trim(),
  };

  if (isValidFirebaseConfig(cleaned)) {
    localStorage.setItem(STORAGE_KEY_FIREBASE_CONFIG, JSON.stringify(cleaned));
  } else {
    localStorage.removeItem(STORAGE_KEY_FIREBASE_CONFIG);
  }
}

/**
 * Extract Firebase fields when a user pastes a JS `firebaseConfig = { ... }` snippet or JSON.
 */
export function parseFirebaseConfigSnippet(raw: string): Partial<FirebaseWebConfig> | null {
  const text = raw.trim();
  if (!text) return null;

  try {
    const parsed = JSON.parse(text) as Partial<FirebaseWebConfig>;
    if (parsed && typeof parsed === "object" && (parsed.apiKey || parsed.projectId)) {
      return parsed;
    }
  } catch {
    // Fall through to regex extraction for JS object literals pasted from Firebase Console
  }

  const extract = (key: keyof FirebaseWebConfig) => {
    const regex = new RegExp(`${key}\\s*:\\s*["'\`]([^"'\`]+)["'\`]`, "i");
    const match = text.match(regex);
    return match?.[1]?.trim() || "";
  };

  const candidate: Partial<FirebaseWebConfig> = {
    apiKey: extract("apiKey"),
    authDomain: extract("authDomain"),
    projectId: extract("projectId"),
    storageBucket: extract("storageBucket"),
    messagingSenderId: extract("messagingSenderId"),
    appId: extract("appId"),
  };

  if (candidate.apiKey || candidate.authDomain || candidate.projectId || candidate.appId) {
    return candidate;
  }
  return null;
}

function mapFirebaseUser(user: FirebaseUser): AuthUser {
  const isGoogle = user.providerData.some((p) => p?.providerId === "google.com");
  return {
    id: user.uid,
    email: user.email || "",
    name: user.displayName || user.email?.split("@")[0] || "Learner",
    avatarUrl: user.photoURL || undefined,
    provider: isGoogle ? "google" : "email",
    createdAt: user.metadata?.creationTime,
  };
}

function formatFirebaseError(err: unknown, fallback: string): string {
  const code = (err as { code?: string })?.code || "";
  const message = (err as { message?: string })?.message || "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in popup was closed before completing.";
    case "auth/unauthorized-domain":
      return `Add "${window.location.hostname}" to Firebase Console → Authentication → Settings → Authorized domains.`;
    case "auth/operation-not-allowed":
      return "Enable Google Sign-In in Firebase Console → Authentication → Sign-in method.";
    case "auth/invalid-api-key":
      return "Your Firebase API key looks invalid. Double-check your Web App config.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please try again.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    default:
      return message || fallback;
  }
}

function attachFirebaseListener(auth: Auth) {
  if (firebaseUnsubscribe) {
    firebaseUnsubscribe();
    firebaseUnsubscribe = null;
  }

  firebaseUnsubscribe = onAuthStateChanged(auth, (fbUser) => {
    if (fbUser) {
      const mapped = mapFirebaseUser(fbUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(mapped));
      notifyListeners(mapped);
    } else {
      try {
        const raw = localStorage.getItem(DEMO_USER_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AuthUser;
          // Preserve explicit demo users when Firebase isn't signed in
          if (parsed.id.startsWith("user-") || parsed.id.startsWith("google-user-")) {
            notifyListeners(parsed);
            return;
          }
        }
      } catch {
        // Ignore parse error
      }
      localStorage.removeItem(DEMO_USER_KEY);
      notifyListeners(null);
    }
  });

  // Resolve any pending OAuth redirect login
  getRedirectResult(auth)
    .then((res) => {
      if (res?.user) {
        const mapped = mapFirebaseUser(res.user);
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(mapped));
        notifyListeners(mapped);
      }
    })
    .catch((err) => {
      console.warn("Firebase redirect result error:", err);
    });
}

export async function ensureFirebaseAuth(overrideConfig?: FirebaseWebConfig): Promise<Auth | null> {
  const config = overrideConfig || getFirebaseConfig();
  if (!isValidFirebaseConfig(config)) {
    return null;
  }

  const signature = JSON.stringify(config);
  if (activeAuth && activeConfigSignature === signature) {
    return activeAuth;
  }

  if (firebaseUnsubscribe) {
    firebaseUnsubscribe();
    firebaseUnsubscribe = null;
  }

  const existingApp = getApps().find((a) => a.name === FIREBASE_APP_NAME);
  if (existingApp) {
    await deleteApp(existingApp).catch(() => undefined);
  } else if (activeApp) {
    await deleteApp(activeApp).catch(() => undefined);
  }

  const app = initializeApp(config, FIREBASE_APP_NAME);
  const auth = getAuth(app);
  activeApp = app;
  activeAuth = auth;
  activeConfigSignature = signature;
  attachFirebaseListener(auth);
  return auth;
}

/**
 * Initialize Firebase Auth eagerly at startup if configured.
 */
if (isFirebaseConfigured()) {
  void ensureFirebaseAuth();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const auth = await ensureFirebaseAuth();
  if (auth?.currentUser) {
    return mapFirebaseUser(auth.currentUser);
  }

  if (auth) {
    await auth.authStateReady().catch(() => undefined);
    if (auth.currentUser) {
      return mapFirebaseUser(auth.currentUser);
    }
  }

  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (raw) return JSON.parse(raw) as AuthUser;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export async function signInWithGoogle(customConfig?: FirebaseWebConfig): Promise<{
  user?: AuthUser;
  error?: string;
  needsSetup?: boolean;
}> {
  const auth = await ensureFirebaseAuth(customConfig);
  if (!auth) {
    return {
      needsSetup: true,
      error: "Firebase Web Config is required to sign in with your real Google account.",
    };
  }

  const provider = new GoogleAuthProvider();
  provider.addScope("email");
  provider.addScope("profile");
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    const credential = await signInWithPopup(auth, provider);
    const mapped = mapFirebaseUser(credential.user);
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(mapped));
    notifyListeners(mapped);
    return { user: mapped };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "auth/popup-blocked") {
      try {
        await signInWithRedirect(auth, provider);
        return {};
      } catch (redirectErr) {
        return { error: formatFirebaseError(redirectErr, "Google Sign-In redirect failed.") };
      }
    }
    return { error: formatFirebaseError(err, "Google Sign-In failed.") };
  }
}

export function signInWithGoogleDemo(): { user: AuthUser } {
  const demoGoogleUser: AuthUser = {
    id: `google-user-${Date.now()}`,
    email: "alex.learnos@gmail.com",
    name: "Alex Rivera",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    provider: "google",
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoGoogleUser));
  notifyListeners(demoGoogleUser);
  return { user: demoGoogleUser };
}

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

  const auth = await ensureFirebaseAuth();
  if (auth) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => undefined);
      }
      const mapped = {
        ...mapFirebaseUser(cred.user),
        name: cleanName || mapFirebaseUser(cred.user).name,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(mapped));
      notifyListeners(mapped);
      return { user: mapped };
    } catch (err) {
      return { error: formatFirebaseError(err, "Failed to create account") };
    }
  }

  // Demo Fallback
  try {
    const rawUsers = localStorage.getItem(DEMO_USERS_DB_KEY);
    const users: Array<{ email: string; pass: string; name: string; id: string }> = rawUsers
      ? JSON.parse(rawUsers)
      : [];

    if (users.some((u) => u.email === cleanEmail)) {
      return { error: "An account with this email already exists. Please sign in." };
    }

    const newId = `user-${Date.now()}`;
    const displayName = cleanName || cleanEmail.split("@")[0];
    users.push({ email: cleanEmail, pass: password, name: displayName, id: newId });
    localStorage.setItem(DEMO_USERS_DB_KEY, JSON.stringify(users));

    const newUser: AuthUser = {
      id: newId,
      email: cleanEmail,
      name: displayName,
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

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !password) {
    return { error: "Email and password are required" };
  }

  const auth = await ensureFirebaseAuth();
  if (auth) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const mapped = mapFirebaseUser(cred.user);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(mapped));
      notifyListeners(mapped);
      return { user: mapped };
    } catch (err) {
      return { error: formatFirebaseError(err, "Sign in failed") };
    }
  }

  // Demo Fallback
  try {
    const rawUsers = localStorage.getItem(DEMO_USERS_DB_KEY);
    const users: Array<{ email: string; pass: string; name: string; id: string }> = rawUsers
      ? JSON.parse(rawUsers)
      : [];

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

    const createdUser: AuthUser = {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      name: cleanEmail
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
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

export async function signOut(): Promise<void> {
  if (activeAuth) {
    try {
      await firebaseSignOut(activeAuth);
    } catch (err) {
      console.warn("Firebase sign out error:", err);
    }
  }

  localStorage.removeItem(DEMO_USER_KEY);
  notifyListeners(null);
}

export function subscribeToAuthChanges(callback: AuthCallback): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
