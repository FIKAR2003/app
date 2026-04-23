const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

async function req(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return res.json();
}

export type Child = {
  id: string;
  name: string;
  birth_date: string;
  gender: 'perempuan' | 'laki-laki' | string;
  avatar_color: string;
  created_at: string;
};

export type WeightEntry = {
  id: string;
  child_id: string;
  date: string;
  weight_kg: number;
  height_cm?: number | null;
  note?: string;
  created_at: string;
};

export type EduItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
};

export type EduDetail = EduItem & {
  heading: string;
  body: string;
  reminder: string;
  tips: string[];
};

export const api = {
  listChildren: (): Promise<Child[]> => req('/children'),
  getChild: (id: string): Promise<Child> => req(`/children/${id}`),
  createChild: (data: Partial<Child>): Promise<Child> =>
    req('/children', { method: 'POST', body: JSON.stringify(data) }),
  updateChild: (id: string, data: Partial<Child>): Promise<Child> =>
    req(`/children/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteChild: (id: string) => req(`/children/${id}`, { method: 'DELETE' }),

  listWeights: (childId: string): Promise<WeightEntry[]> =>
    req(`/children/${childId}/weights`),
  createWeight: (data: Partial<WeightEntry>): Promise<WeightEntry> =>
    req('/weights', { method: 'POST', body: JSON.stringify(data) }),
  deleteWeight: (id: string) => req(`/weights/${id}`, { method: 'DELETE' }),

  listEducation: (): Promise<EduItem[]> => req('/education'),
  getEducation: (id: string): Promise<EduDetail> => req(`/education/${id}`),
};

export function ageInMonths(birthDate: string): number {
  const bd = new Date(birthDate);
  const now = new Date();
  const months = (now.getFullYear() - bd.getFullYear()) * 12 + (now.getMonth() - bd.getMonth());
  return Math.max(0, months);
}

export function formatAge(birthDate: string): string {
  const m = ageInMonths(birthDate);
  const years = Math.floor(m / 12);
  const months = m % 12;
  if (years === 0) return `${months} bln`;
  return `${years} th ${months} bln`;
}

export function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}
