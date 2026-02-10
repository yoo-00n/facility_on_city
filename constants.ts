
import { SafetyGrade } from './types';

export const API_BASE_URL = 'https://apis.data.go.kr/B552016/PublicFacilSafetyMngService';
export const SERVICE_KEY = 'e3f5546fcc3dd75d80c569187e86ff7b16b8b5077431c8379c9edd51d7a960f7';

export const GRADE_CONFIG: Record<SafetyGrade, { color: string; bg: string; text: string; label: string }> = {
  'A': { color: '#10b981', bg: 'bg-emerald-100', text: 'text-emerald-700', label: '최상 (A)' },
  'B': { color: '#3b82f6', bg: 'bg-blue-100', text: 'text-blue-700', label: '양호 (B)' },
  'C': { color: '#f59e0b', bg: 'bg-amber-100', text: 'text-amber-700', label: '보통 (C)' },
  'D': { color: '#ef4444', bg: 'bg-red-100', text: 'text-red-700', label: '미흡 (D)' },
  'E': { color: '#7f1d1d', bg: 'bg-red-900', text: 'text-white', label: '불량 (E)' },
  'Unknown': { color: '#94a3b8', bg: 'bg-gray-100', text: 'text-gray-500', label: '미분류' }
};

export const DEFAULT_CENTER = { lat: 37.5665, lng: 126.9780 }; // Seoul City Hall
