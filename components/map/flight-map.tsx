'use client';

import dynamic from 'next/dynamic';
import { Flight } from '@/lib/store/flight-store';

const FlightMapInner = dynamic(
  () => import('./flight-map-inner'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" />
          <p className="text-cyan-400/70 font-mono text-sm">Loading map...</p>
        </div>
      </div>
    )
  }
);

interface FlightMapProps {
  flights: Flight[];
  selectedFlight: Flight | null;
  onFlightSelect: (flight: Flight | null) => void;
  onFlightHover: (flight: Flight | null) => void;
}

export default function FlightMap({ flights, selectedFlight, onFlightSelect, onFlightHover }: FlightMapProps) {
  return (
    <FlightMapInner 
      flights={flights} 
      selectedFlight={selectedFlight}
      onFlightSelect={onFlightSelect}
      onFlightHover={onFlightHover}
    />
  );
}
