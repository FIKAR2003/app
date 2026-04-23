import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;
const TOKEN_KEY = 'auth_token';

export const assetUrl = (p?: string | null) => (p ? `${BASE}${p}` : undefined);

export const tokenStore = {
  get: () => AsyncStorage.getItem(TOKEN_KEY),
  set: (t: string) => AsyncStorage.setItem(TOKEN_KEY, t),
  clear: () => AsyncStorage.removeItem(TOKEN_KEY),
};

async function req(path: string, options: RequestInit = {}) {
  const token = await tokenStore.get();
  const headers: any = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}/api${path}`, { ...options, headers });
  if (!res.ok) {
    const txt = await res.text();
    let msg = txt;
    try { msg = JSON.parse(txt).detail || txt; } catch {}
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return res.json();
}

export type User = { id: string; email: string; name: string };
export type Child = { id: string; user_id?: string; name: string; birth_date: string; gender: string; avatar_color: string; created_at: string };
export type WeightEntry = { id: string; child_id: string; date: string; weight_kg: number; height_cm?: number | null; note?: string; created_at: string };
export type EduItem = { id: string; title: string; subtitle: string; icon: string; color: string; image?: string };
export type EduDetail = EduItem & { heading: string; body: string; reminder: string; tips: string[] };

export const api = {
  register: (email: string, password: string, name: string): Promise<{ access_token: string; user: User }> =>
    req('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) }),
  login: (email: string, password: string): Promise<{ access_token: string; user: User }> =>
    req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: (): Promise<User> => req('/auth/me'),

  listChildren: (): Promise<Child[]> => req('/children'),
  getChild: (id: string): Promise<Child> => req(`/children/${id}`),
  createChild: (data: Partial<Child>): Promise<Child> => req('/children', { method: 'POST', body: JSON.stringify(data) }),
  updateChild: (id: string, data: Partial<Child>): Promise<Child> => req(`/children/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteChild: (id: string) => req(`/children/${id}`, { method: 'DELETE' }),

  listWeights: (childId: string): Promise<WeightEntry[]> => req(`/children/${childId}/weights`),
  createWeight: (data: Partial<WeightEntry>): Promise<WeightEntry> => req('/weights', { method: 'POST', body: JSON.stringify(data) }),
  deleteWeight: (id: string) => req(`/weights/${id}`, { method: 'DELETE' }),

  listEducation: (): Promise<EduItem[]> => req('/education'),
  getEducation: (id: string): Promise<EduDetail> => req(`/education/${id}`),
};

export function ageInMonths(birthDate: string): number {
  const bd = new Date(birthDate);
  const now = new Date();
  return Math.max(0, (now.getFullYear() - bd.getFullYear()) * 12 + (now.getMonth() - bd.getMonth()));
}
export function formatAge(birthDate: string): string {
  const m = ageInMonths(birthDate);
  const y = Math.floor(m / 12); const mm = m % 12;
  return y === 0 ? `${mm} bln` : `${y} th ${mm} bln`;
}
export function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  } catch { return dateStr; }
}
