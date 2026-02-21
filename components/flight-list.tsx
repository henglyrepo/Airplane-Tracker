'use client';

import { Flight } from '@/lib/store/flight-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plane, MapPin, Navigation, BarChart3 } from 'lucide-react';

interface FlightListProps {
  flights: Flight[];
}

export default function FlightList({ flights }: FlightListProps) {
  // Limit to 20 flights for performance
  const displayedFlights = flights.slice(0, 20);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="h-5 w-5" />
          Recent Flights
          <Badge variant="outline">{flights.length} total</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[500px] overflow-y-auto">
        {displayedFlights.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No flight data available
          </p>
        ) : (
          displayedFlights.map((flight) => (
            <div
              key={flight.icao24}
              className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">
                      {flight.callsign || flight.icao24}
                    </span>
                    <Badge variant="secondary">{flight.originCountry}</Badge>
                    {flight.onGround && (
                      <Badge variant="destructive">On Ground</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {flight.latitude !== null && flight.longitude !== null ? (
                        <span>
                          {flight.latitude.toFixed(2)},{' '}
                          {flight.longitude.toFixed(2)}
                        </span>
                      ) : (
                        <span>No position</span>
                      )}
                    </div>
                    {flight.barometricAltitude !== null && (
                      <div className="flex items-center gap-1">
                        <BarChart3 className="h-3 w-3" />
                        <span>
                          Altitude: {Math.round(flight.barometricAltitude)} m
                        </span>
                      </div>
                    )}
                    {flight.velocity !== null && (
                      <div className="flex items-center gap-1">
                        <Navigation className="h-3 w-3" />
                        <span>
                          Speed: {Math.round(flight.velocity * 3.6)} km/h
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}