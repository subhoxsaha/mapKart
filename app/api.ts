import { EONETResponse, GeoJSONResponse } from './types';

const BASE_URL = 'https://eonet.gsfc.nasa.gov/api/v3';

export async function fetchEvents(params?: {
  category?: string;
  source?: string;
  status?: 'open' | 'closed' | 'all';
  limit?: number;
  days?: number;
  bbox?: string;
}): Promise<EONETResponse> {
  const searchParams = new URLSearchParams();
  
  if (params?.category) searchParams.set('category', params.category);
  if (params?.source) searchParams.set('source', params.source);
  if (params?.status) searchParams.set('status', params.status);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.days) searchParams.set('days', params.days.toString());
  if (params?.bbox) searchParams.set('bbox', params.bbox);

  const url = `${BASE_URL}/events${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch events: ${res.status}`);
  
  return res.json();
}

export async function fetchEventsGeoJSON(params?: {
  category?: string;
  source?: string;
  status?: 'open' | 'closed' | 'all';
  limit?: number;
  days?: number;
  bbox?: string;
}): Promise<GeoJSONResponse> {
  const searchParams = new URLSearchParams();
  
  if (params?.category) searchParams.set('category', params.category);
  if (params?.source) searchParams.set('source', params.source);
  if (params?.status) searchParams.set('status', params.status);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.days) searchParams.set('days', params.days.toString());
  if (params?.bbox) searchParams.set('bbox', params.bbox);

  const url = `${BASE_URL}/events/geojson${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch events: ${res.status}`);
  
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE_URL}/categories`);
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}