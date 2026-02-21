import { create } from 'zustand';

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
}

interface FlightStore {
  flights: Flight[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setFlights: (flights: Flight[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateLastUpdated: () => void;
  fetchFlights: () => Promise<void>;
}

export const useFlightStore = create<FlightStore>((set, get) => ({
  flights: [],
  loading: false,
  error: null,
  lastUpdated: null,
  searchQuery: '',
  setFlights: (flights) => set({ flights }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  updateLastUpdated: () => set({ lastUpdated: new Date() }),
  fetchFlights: async () => {
    const { setLoading, setError, setFlights, updateLastUpdated } = get();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/flights');
      if (!response.ok) {
        throw new Error(`Failed to fetch flights: ${response.statusText}`);
      }
      const data = await response.json();
      setFlights(data);
      updateLastUpdated();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },
}));