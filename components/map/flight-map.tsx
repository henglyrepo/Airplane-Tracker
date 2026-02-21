'use client';

import dynamic from 'next/dynamic';
import { Flight } from '@/lib/store/flight-store';

const FlightMapInner = dynamic(
  () => import('./flight-map-inner'),
  { 
    ssr: false,
    loading: () => <div className="h-[600px] w-full bg-muted animate-pulse rounded-lg" />
  }
);

interface FlightMapProps {
  flights: Flight[];
}

export default function FlightMap({ flights }: FlightMapProps) {
  return <FlightMapInner flights={flights} />;
}
