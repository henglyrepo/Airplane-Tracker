'use client';

import { Flight } from '@/lib/store/flight-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plane, Globe, BarChart3, Zap } from 'lucide-react';

interface StatsCardsProps {
  flights: Flight[];
}

export default function StatsCards({ flights }: StatsCardsProps) {
  const flightsInAir = flights.filter((f) => !f.onGround);
  const flightsWithAltitude = flights.filter((f) => f.barometricAltitude !== null);
  const avgAltitude = flightsWithAltitude.length > 0
    ? flightsWithAltitude.reduce((sum, f) => sum + (f.barometricAltitude || 0), 0) / flightsWithAltitude.length
    : 0;

  const flightsWithSpeed = flights.filter((f) => f.velocity !== null);
  const avgSpeed = flightsWithSpeed.length > 0
    ? flightsWithSpeed.reduce((sum, f) => sum + (f.velocity || 0), 0) / flightsWithSpeed.length
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Flights</CardTitle>
          <Plane className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{flights.length}</div>
          <p className="text-xs text-muted-foreground">
            Tracked in real-time
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Flights in Air</CardTitle>
          <Globe className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{flightsInAir.length}</div>
          <p className="text-xs text-muted-foreground">
            {flights.length > 0 ? `${Math.round((flightsInAir.length / flights.length) * 100)}% of total` : 'No data'}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Altitude</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{Math.round(avgAltitude)} m</div>
          <p className="text-xs text-muted-foreground">
            Across {flightsWithAltitude.length} flights
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Speed</CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{Math.round(avgSpeed * 3.6)} km/h</div>
          <p className="text-xs text-muted-foreground">
            Ground speed average
          </p>
        </CardContent>
      </Card>
    </div>
  );
}