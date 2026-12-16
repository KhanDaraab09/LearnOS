const AUTH_USER_KEY = "learnos_auth_user";

export const USER_SCOPED_KEYS = [
  "learnos_interview_history",
  "learnos_syllabus_data",
  "learnos_tutor_chat",
  "learnos_career_roadmap",
  "learnos_roadmap_completed_skills",
  "learnos_study_time_seconds",
  "learnos_active_days",
] as const;

export function getActiveUserId(): string {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { id?: string };
      if (parsed?.id && typeof parsed.id === "string") {
        return parsed.id;
      }
    }
  } catch {
    // Ignore storage read issues
  }
  return "guest";
}

export function scopedStorageKey(baseKey: string, userId?: string): string {
  const uid = userId || getActiveUserId();
  return `${baseKey}__${uid}`;
}

export function resetUserWorkspaceData(userId: string): void {
  if (!userId) return;
  try {
    for (const baseKey of USER_SCOPED_KEYS) {
      localStorage.removeItem(scopedStorageKey(baseKey, userId));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Ensures any first-time / newly signed-up account starts with a 100% clean workspace.
 * Returns `true` if this account was freshly initialized during this call.
 */
export function ensureFreshAccountInitialized(userId: string): boolean {
  if (!userId || userId === "guest") return false;
  const initFlagKey = `learnos_account_init__${userId}`;
  try {
    if (!localStorage.getItem(initFlagKey)) {
      resetUserWorkspaceData(userId);
      localStorage.setItem(initFlagKey, String(Date.now()));
      return true;
    }
  } catch {
    // Ignore storage errors
  }
  return false;
}

export function hasSeenFlagshipIntro(userId: string): boolean {
  if (!userId || userId === "guest") return true;
  try {
    return localStorage.getItem(`learnos_intro_seen__${userId}`) === "1";
  } catch {
    return false;
  }
}

export function markFlagshipIntroSeen(userId: string): void {
  if (!userId || userId === "guest") return;
  try {
    localStorage.setItem(`learnos_intro_seen__${userId}`, "1");
  } catch {
    // Ignore
  }
}

export function isIntroSkippedOnLogin(userId: string): boolean {
  if (!userId || userId === "guest") return false;
  try {
    return localStorage.getItem(`learnos_intro_skip__${userId}`) === "1";
  } catch {
    return false;
  }
}

export function setIntroSkippedOnLogin(userId: string, skip: boolean): void {
  if (!userId || userId === "guest") return;
  try {
    if (skip) {
      localStorage.setItem(`learnos_intro_skip__${userId}`, "1");
    } else {
      localStorage.removeItem(`learnos_intro_skip__${userId}`);
    }
  } catch {
    // Ignore
  }
}
