const ACCESS_TOKEN_KEY = 'vb_access_token';
const REFRESH_TOKEN_KEY = 'vb_refresh_token';
const USER_KEY = 'vb_user';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredUser(user: User): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'customer' | 'hospital_staff' | 'vitalbytes_staff';
  phone?: string;
  avatarUrl?: string;
  isVerified: boolean;
  hospitalId?: string;
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export function hasRole(user: User | null, roles: User['role'][]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}

export function getPortalPath(role: User['role']): string {
  switch (role) {
    case 'customer':
      return '/dashboard';
    case 'hospital_staff':
      return '/hospital';
    case 'vitalbytes_staff':
      return '/staff';
    default:
      return '/';
  }
}