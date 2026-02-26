import { create } from 'zustand';

export interface FlightPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Flight {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number | null;
  latitude: number | null;
  barometricAltitude: number | null;
  onGround: boolean;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  sensors: number[] | null;
  geoAltitude: number | null;
  squawk: string | null;
  spi: boolean;
  positionSource: number;
  category: number;
  positionHistory?: FlightPosition[];
}

export type MapStyle = 'dark' | 'satellite' | 'radar';
export type TrailDuration = 5 | 15 | 30 | 60;

interface FlightStore {
  flights: Flight[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  searchQuery: string;
  mapStyle: MapStyle;
  trailDuration: TrailDuration;
  iconSize: number;
  setSearchQuery: (query: string) => void;
  setFlights: (flights: Flight[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setMapStyle: (style: MapStyle) => void;
  setTrailDuration: (duration: TrailDuration) => void;
  setIconSize: (size: number) => void;
  updateLastUpdated: () => void;
  fetchFlights: () => Promise<void>;
}

const MAX_HISTORY_POINTS = 60;

const getInitialMapStyle = (): MapStyle => {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem('mapStyle');
  if (saved === 'dark' || saved === 'satellite' || saved === 'radar') {
    return saved;
  }
  return 'dark';
};

const getInitialTrailDuration = (): TrailDuration => {
  if (typeof window === 'undefined') return 15;
  const saved = localStorage.getItem('trailDuration');
  if (!saved) return 15;
  const parsed = parseInt(saved, 10);
  if ([5, 15, 30, 60].includes(parsed)) {
    return parsed as TrailDuration;
  }
  return 15;
};

const getInitialIconSize = (): number => {
  if (typeof window === 'undefined') return 30;
  const saved = localStorage.getItem('iconSize');
  if (!saved) return 30;
  const parsed = parseInt(saved, 10);
  if (!isNaN(parsed) && parsed >= 10 && parsed <= 60) {
    return parsed;
  }
  return 30;
};

function mergeFlightWithHistory(oldFlights: Flight[], newFlights: Flight[]): Flight[] {
  const flightMap = new Map<string, Flight>();
  
  for (const flight of oldFlights) {
    if (flight.positionHistory && flight.positionHistory.length > 0) {
      flightMap.set(flight.icao24, flight);
    }
  }
  
  for (const newFlight of newFlights) {
    const existingFlight = flightMap.get(newFlight.icao24);
    
    if (existingFlight && newFlight.latitude !== null && newFlight.longitude !== null) {
      const history = existingFlight.positionHistory || [];
      const now = Date.now();
      
      const newHistoryPoint: FlightPosition = {
        latitude: newFlight.latitude,
        longitude: newFlight.longitude,
        timestamp: now,
      };
      
      const cutoffTime = now - (MAX_HISTORY_POINTS * 1000);
      const filteredHistory = history.filter(p => p.timestamp > cutoffTime);
      const updatedHistory = [...filteredHistory, newHistoryPoint].slice(-MAX_HISTORY_POINTS);
      
      newFlight.positionHistory = updatedHistory;
    } else if (newFlight.latitude !== null && newFlight.longitude !== null) {
      newFlight.positionHistory = [{
        latitude: newFlight.latitude,
        longitude: newFlight.longitude,
        timestamp: Date.now(),
      }];
    }
    
    flightMap.set(newFlight.icao24, newFlight);
  }
  
  return Array.from(flightMap.values());
}

export const useFlightStore = create<FlightStore>((set, get) => ({
  flights: [],
  loading: false,
  error: null,
  lastUpdated: null,
  searchQuery: '',
  mapStyle: getInitialMapStyle(),
  trailDuration: getInitialTrailDuration(),
  iconSize: getInitialIconSize(),
  setFlights: (flights) => set({ flights }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setMapStyle: (style) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mapStyle', style);
    }
    set({ mapStyle: style });
  },
  setTrailDuration: (duration) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trailDuration', duration.toString());
    }
    set({ trailDuration: duration });
  },
  setIconSize: (size) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('iconSize', size.toString());
    }
    set({ iconSize: size });
  },
  updateLastUpdated: () => set({ lastUpdated: new Date() }),
  fetchFlights: async () => {
    const { setLoading, setError, flights: oldFlights, setFlights, updateLastUpdated } = get();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/flights');
      if (!response.ok) {
        throw new Error(`Failed to fetch flights: ${response.statusText}`);
      }
      const data: Flight[] = await response.json();
      const mergedFlights = mergeFlightWithHistory(oldFlights, data);
      setFlights(mergedFlights);
      updateLastUpdated();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },
}));
