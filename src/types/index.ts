export interface Business {
  name: string;
  mapsUrl?: string;
  website?: string;
  phone?: string;
  address?: string;
  rating?: number;
  reviews?: number;
  category?: string;
  latitude?: number;
  longitude?: number;
}

export interface LeadSearchOptions {
  niche: string;
  city: string;
  country: string;
  maxResults?: number;
}
