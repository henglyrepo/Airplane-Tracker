'use client';

import { useEffect } from 'react';
import Header from '@/components/header';
import StatsCards from '@/components/stats-cards';
import FlightMap from '@/components/map/flight-map';
import FlightList from '@/components/flight-list';
import { useFlightStore } from '@/lib/store/flight-store';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Home() {
  const { flights, loading, error, fetchFlights, searchQuery, setSearchQuery } = useFlightStore();

  const filteredFlights = flights.filter((flight) =>
    flight.originCountry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    fetchFlights();
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchFlights, 30000);
    return () => clearInterval(interval);
  }, [fetchFlights]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 space-y-8">
        {error && (
          <Card className="border-destructive bg-destructive/10">
            <CardContent className="pt-6 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">Error loading flight data</p>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button
                onClick={fetchFlights}
                variant="outline"
                size="sm"
                className="ml-auto gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        <StatsCards flights={filteredFlights} />

        <div className="flex items-center space-x-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by country (e.g. United States, Germany)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          {searchQuery && (
            <Button
              variant="ghost"
              onClick={() => setSearchQuery('')}
              size="sm"
            >
              Clear
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                {loading && filteredFlights.length === 0 ? (
                  <div className="h-[600px] flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <Progress value={33} className="w-64" />
                      <p className="text-muted-foreground">
                        Loading real-time flight data...
                      </p>
                    </div>
                  </div>
                ) : (
                  <FlightMap flights={filteredFlights} />
                )}
              </CardContent>
            </Card>
          </div>
          <div>
            <FlightList flights={filteredFlights} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">About This Tracker</h3>
              <p className="text-sm text-muted-foreground">
                This real-time airplane tracker uses data from the OpenSky Network,
                a community-based receiver network that provides live air traffic data.
                Flights are updated every minute, showing aircraft positions, altitudes,
                speeds, and headings worldwide.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Data Sources</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• OpenSky Network: Real-time aircraft states</li>
                <li>• OpenStreetMap: Base map tiles</li>
                <li>• Leaflet: Interactive mapping library</li>
                <li>• Next.js 15: React framework with server components</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Airplane Tracker • Built with Next.js • Data updates every 30 seconds •
            This tool is for demonstration purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}