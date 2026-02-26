'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Flight } from '@/lib/store/flight-store';
import { Plane, MapPin, Navigation, BarChart3, Wind, Timer } from 'lucide-react';

interface FlightDetailsPanelProps {
  flight: Flight | null;
  onClose: () => void;
}

export default function FlightDetailsPanel({ flight, onClose }: FlightDetailsPanelProps) {
  if (!flight) return null;

  const formatSpeed = (speed: number | null) => {
    if (speed === null) return 'N/A';
    return `${Math.round(speed * 3.6)} km/h`;
  };

  const formatAltitude = (alt: number | null) => {
    if (alt === null) return 'N/A';
    return `${Math.round(alt)} m`;
  };

  return (
    <AnimatePresence>
      {flight && (
        <motion.div
          initial={{ opacity: 0, x: 100, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed right-4 top-20 w-80 glass rounded-xl border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.2)] z-50 overflow-hidden"
        >
          <div className="p-4 border-b border-cyan-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/20">
                  <Plane className="h-5 w-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-bold text-cyan-400 text-lg">
                    {flight.callsign || 'Unknown'}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono">
                    {flight.icao24}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto scrollbar-thin">
            <div className="glass rounded-lg p-3 border border-cyan-500/10">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <MapPin className="h-4 w-4" />
                <span>Origin Country</span>
              </div>
              <div className="font-semibold">{flight.originCountry}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-lg p-3 border border-purple-500/20">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Navigation className="h-4 w-4" />
                  <span>Speed</span>
                </div>
                <div className="font-semibold text-purple-400">
                  {formatSpeed(flight.velocity)}
                </div>
              </div>

              <div className="glass rounded-lg p-3 border border-green-500/20">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <BarChart3 className="h-4 w-4" />
                  <span>Altitude</span>
                </div>
                <div className="font-semibold text-green-400">
                  {formatAltitude(flight.barometricAltitude)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-lg p-3 border border-pink-500/20">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Wind className="h-4 w-4" />
                  <span>Heading</span>
                </div>
                <div className="font-semibold text-pink-400">
                  {flight.trueTrack !== null ? `${Math.round(flight.trueTrack)}°` : 'N/A'}
                </div>
              </div>

              <div className="glass rounded-lg p-3 border border-cyan-500/20">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Timer className="h-4 w-4" />
                  <span>Vertical Rate</span>
                </div>
                <div className="font-semibold text-cyan-400">
                  {flight.verticalRate !== null ? `${Math.round(flight.verticalRate)} m/s` : 'N/A'}
                </div>
              </div>
            </div>

            <div className="glass rounded-lg p-3 border border-cyan-500/10">
              <div className="text-sm text-muted-foreground mb-2">Position</div>
              <div className="font-mono text-sm">
                {flight.latitude !== null && flight.longitude !== null ? (
                  <div className="space-y-1">
                    <div>Lat: <span className="text-cyan-400">{flight.latitude.toFixed(4)}°</span></div>
                    <div>Lon: <span className="text-cyan-400">{flight.longitude.toFixed(4)}°</span></div>
                  </div>
                ) : (
                  <span className="text-muted-foreground">Position unavailable</span>
                )}
              </div>
            </div>

            <div className="glass rounded-lg p-3 border border-cyan-500/10">
              <div className="text-sm text-muted-foreground mb-2">Status</div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                flight.onGround 
                  ? 'bg-gray-500/20 text-gray-400' 
                  : 'bg-green-500/20 text-green-400'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  flight.onGround ? 'bg-gray-400' : 'bg-green-400 animate-pulse'
                }`} />
                {flight.onGround ? 'On Ground' : 'In Flight'}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
