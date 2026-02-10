
import { ApiResponse, SafetyFacility } from '../types';
import { API_BASE_URL, SERVICE_KEY } from '../constants';

export async function fetchSafetyFacilities(params: {
  facilAddr?: string;
  facilNm?: string;
  pageNo?: number;
  numOfRows?: number;
}): Promise<SafetyFacility[]> {
  const { facilAddr = '', facilNm = '', pageNo = 1, numOfRows = 100 } = params;
  
  const url = new URL(`${API_BASE_URL}/getPublicFacilSafetyMngList`);
  url.searchParams.append('serviceKey', SERVICE_KEY);
  url.searchParams.append('type', 'json');
  url.searchParams.append('pageNo', pageNo.toString());
  url.searchParams.append('numOfRows', numOfRows.toString());
  
  if (facilAddr) url.searchParams.append('facilAddr', facilAddr);
  if (facilNm) url.searchParams.append('facilNm', facilNm);

  try {
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('API request failed');
    
    const data: ApiResponse = await response.json();
    
    if (data.response.header.resultCode !== '0') {
      console.warn(`API Error: ${data.response.header.resultMsg}`);
      return [];
    }

    const items = data.response.body.items.item;
    return Array.isArray(items) ? items : items ? [items] : [];
  } catch (error) {
    console.error('Failed to fetch safety facilities:', error);
    return [];
  }
}

// Distance calculation using Haversine formula
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}
