'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/header';
import StatsCards from '@/components/stats-cards';
import ParticleBackground from '@/components/ui/particle-background';
import FlightMap from '@/components/maplibre/flight-map';
import AdUnit from '@/components/ads/AdUnit';
import { useFlightStore, Flight } from '@/lib/store/flight-store';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Info, Plane, Navigation, BarChart3, Wind, Timer, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { flights, loading, error, fetchFlights, searchQuery, setSearchQuery } = useFlightStore();
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [hoveredFlight, setHoveredFlight] = useState<Flight | null>(null);

  const activeFlight = selectedFlight || hoveredFlight;

  const filteredFlights = flights.filter((flight) => {
    const query = searchQuery.toLowerCase();
    return (
      flight.originCountry.toLowerCase().includes(query) ||
      (flight.callsign && flight.callsign.toLowerCase().includes(query)) ||
      flight.icao24.toLowerCase().includes(query)
    );
  });

  useEffect(() => {
    fetchFlights();
    const interval = setInterval(fetchFlights, 10000);
    return () => clearInterval(interval);
  }, [fetchFlights]);

  useEffect(() => {
    if (flights.length === 0 && !error) {
      fetchFlights();
    }
  }, [flights.length, error, fetchFlights]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />
      
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <main className="relative z-10 container mx-auto px-4 py-6 space-y-6">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-destructive/50 bg-destructive/10">
                <CardContent className="pt-4 flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <div className="flex-1">
                    <p className="font-medium text-destructive">Error loading flight data</p>
                    <p className="text-sm text-muted-foreground">{error}</p>
                  </div>
                  <Button
                    onClick={fetchFlights}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-cyan-500/30 hover:bg-cyan-500/10"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retry
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <StatsCards flights={filteredFlights} />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 glass rounded-lg px-4 py-2">
              <Plane className="h-4 w-4 text-cyan-400" />
              <span className="text-sm font-medium text-cyan-400">Live Map</span>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground">
            {filteredFlights.length} flights tracked
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-3"
          >
            <Card className="glass border-cyan-500/20 overflow-hidden">
              <CardContent className="p-0">
                <div className="h-[70vh] min-h-[500px] relative">
                  {loading && flights.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/30 backdrop-blur-sm z-20">
                      <div className="text-center space-y-4">
                        <Loader2 className="h-12 w-12 text-cyan-400 animate-spin mx-auto" />
                        <p className="text-cyan-400/70 font-mono text-sm">
                          Loading real-time flight data...
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <FlightMap
                    flights={filteredFlights}
                    selectedFlight={selectedFlight}
                    onFlightSelect={setSelectedFlight}
                    onFlightHover={setHoveredFlight}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="space-y-4"
          >
            <Card className="glass border-cyan-500/20">
              <CardContent className="pt-4">
                <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  Quick Stats
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Flights</span>
                    <span className="text-cyan-400 font-mono">
                      {filteredFlights.filter(f => !f.onGround).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">On Ground</span>
                    <span className="text-gray-400 font-mono">
                      {filteredFlights.filter(f => f.onGround).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Countries</span>
                    <span className="text-purple-400 font-mono">
                      {new Set(filteredFlights.map(f => f.originCountry)).size}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-cyan-500/20">
              <CardContent className="pt-4">
                <h3 className="font-semibold text-cyan-400 mb-3">Legend</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                    <span className="text-muted-foreground">High (&gt;35k ft)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-400 shadow-[0_0_8px_#10b981]" />
                    <span className="text-muted-foreground">Medium (20-35k ft)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_8px_#f59e0b]" />
                    <span className="text-muted-foreground">Low (10-20k ft)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400 shadow-[0_0_8px_#ef4444]" />
                    <span className="text-muted-foreground">Ground</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {activeFlight && (
              <Card className="glass border-cyan-500/30">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-cyan-400 flex items-center gap-2">
                      <Plane className="h-4 w-4" />
                      {selectedFlight ? 'Selected' : 'Hovered'} Flight
                    </h3>
                    {selectedFlight && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFlight(null)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-cyan-400"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Callsign</span>
                      <span className="text-cyan-400 font-mono font-bold">
                        {activeFlight.callsign?.trim() || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Country</span>
                      <span className="text-cyan-400 font-mono">
                        {activeFlight.originCountry}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1">
                        <BarChart3 className="h-3 w-3 text-purple-400" />
                        <span className="text-xs text-muted-foreground">ALT</span>
                        <span className="text-purple-400 font-mono ml-auto">
                          {activeFlight.barometricAltitude ? `${Math.round(activeFlight.barometricAltitude)} ft` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Navigation className="h-3 w-3 text-green-400" />
                        <span className="text-xs text-muted-foreground">SPD</span>
                        <span className="text-green-400 font-mono ml-auto">
                          {activeFlight.velocity ? `${Math.round(activeFlight.velocity * 1.944)} kts` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="h-3 w-3 text-pink-400" />
                        <span className="text-xs text-muted-foreground">HDG</span>
                        <span className="text-pink-400 font-mono ml-auto">
                          {activeFlight.trueTrack !== null ? `${Math.round(activeFlight.trueTrack)}°` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Timer className="h-3 w-3 text-cyan-400" />
                        <span className="text-xs text-muted-foreground">SQUAWK</span>
                        <span className="text-cyan-400 font-mono ml-auto">
                          {activeFlight.squawk || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-cyan-500/20">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Position</span>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground">
                        {activeFlight.latitude?.toFixed(2)}°, {activeFlight.longitude?.toFixed(2)}°
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Status</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        activeFlight.onGround 
                          ? 'bg-gray-500/20 text-gray-400' 
                          : 'bg-green-500/20 text-green-400'
                      }`}>
                        {activeFlight.onGround ? 'On Ground' : 'In Flight'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <Card className="glass border-cyan-500/10">
            <CardContent className="pt-4">
              <h3 className="font-semibold mb-2">About This Tracker</h3>
              <p className="text-sm text-muted-foreground">
                Real-time airplane tracker using OpenSky Network data. Click on any flight to view details.
                Flight trails show recent aircraft paths.
              </p>
            </CardContent>
          </Card>
          <Card className="glass border-cyan-500/10">
            <CardContent className="pt-4">
              <h3 className="font-semibold mb-2">Data Sources</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• OpenSky Network: Real-time aircraft states</li>
                <li>• MapLibre GL: WebGL-powered map</li>
                <li>• Data updates every 10 seconds</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-center">
          <AdUnit slot="1234567890" format="horizontal" className="w-full max-w-[728px]" />
        </div>
      </div>

      <footer className="relative z-10 border-t border-cyan-500/20 py-4 glass">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Airplane Tracker 2.0 • Built with Next.js • 
            Data updates every 10 seconds • For demonstration purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}
