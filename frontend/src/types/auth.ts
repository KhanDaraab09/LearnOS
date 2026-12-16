export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  provider: "google" | "email" | "demo";
  createdAt?: string;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
}
