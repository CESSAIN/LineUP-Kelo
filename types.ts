export interface DetailedRating {
  artist: number;
  sound: number;
  scenography: number;
  performance: number;
  venue: number;
}

export interface ConcertPhoto {
  url: string;
  source: 'upload' | 'ai';
  caption?: string;
}

export interface ConcertAnalysis {
  headline: string;
  tags: string[];
  intensity: number;
  nextGigRecommendation: string;
}

export interface Concert {
  id: string;
  artist: string;
  tourName?: string;
  venue: string;
  city: string;
  country: string;
  date: string; // ISO string
  rating: number; // Overall 1-5
  companions: string[]; // Names of friends
  openingActs?: string[]; // Supporting bands (Col 9)
  ticketPrice?: string; // e.g. "$100" (Col 10)
  seatLocation?: string; // e.g. "Floor A" (Col 11)
  detailedRating?: DetailedRating;
  photos: ConcertPhoto[];
  notes?: string;
  analysis?: ConcertAnalysis;
  setlist?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  homeCity?: string;
  bio?: string;
  concerts: Concert[];
}

export enum AppView {
  PASSPORT = 'PASSPORT',
  LOG = 'LOG',
  ADD = 'ADD',
  PHOTOS = 'PHOTOS',
  SETTINGS = 'SETTINGS',
  DETAIL = 'DETAIL'
}