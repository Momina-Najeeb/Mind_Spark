export interface AuthUser {
  userId: string;
  userName: string;
  email: string;
  learningPreference: string | null;
}

const AUTH_KEY = "mindspark_user";

export function getStoredUser(): AuthUser | null {
  const stored = localStorage.getItem(AUTH_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem(AUTH_KEY);
}

export function getUserId(): string | null {
  const user = getStoredUser();
  return user?.userId ?? null;
}
