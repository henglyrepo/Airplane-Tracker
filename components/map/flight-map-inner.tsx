'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from 'react-leaflet';
import { Icon, DivIcon, LatLngBounds } from 'leaflet';
import { Flight, useFlightStore } from '@/lib/store/flight-store';

function initLeaflet() {
  if (typeof window === 'undefined') return;
  delete (Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  });
}

interface FlightMapInnerProps {
  flights: Flight[];
  selectedFlight: Flight | null;
  onFlightSelect: (flight: Flight | null) => void;
  onFlightHover: (flight: Flight | null) => void;
}



const MAP_STYLES = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri',
  },
  radar: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

function getAltitudeColor(altitude: number | null): string {
  if (altitude === null) return '#6b7280';
  if (altitude > 35000) return '#00f0ff';
  if (altitude > 20000) return '#10b981';
  if (altitude > 10000) return '#f59e0b';
  return '#ef4444';
}

function createPlaneIcon(heading: number | null, altitude: number | null, isSelected: boolean, callsign: string | null): DivIcon {
  const color = getAltitudeColor(altitude);
  const rotation = heading !== null ? heading : 0;
  const size = isSelected ? 48 : 32;

  return new DivIcon({
    className: 'plane-marker',
    html: `
      <div style="
        transform: rotate(${rotation}deg);
        width: ${size}px;
        height: ${size}px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
      ">
        ${isSelected ? `
          <div style="
            position: absolute;
            width: ${size + 20}px;
            height: ${size + 20}px;
            border-radius: 50%;
            background: ${color}20;
            border: 2px solid ${color};
            animation: pulse 1.5s ease-out infinite;
          "></div>
        ` : ''}
        <svg 
          width="${size}" 
          height="${size}" 
          viewBox="0 0 24 24" 
          fill="${color}"
          style="
            transform: rotate(45deg);
            filter: drop-shadow(0 0 ${isSelected ? 10 : 5}px ${color});
          "
        >
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
        ${isSelected && callsign ? `
          <div style="
            position: absolute;
            top: -8px;
            background: rgba(0,0,0,0.85);
            color: ${color};
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            font-family: monospace;
            white-space: nowrap;
            border: 1px solid ${color}40;
            z-index: 1000;
          ">${callsign.trim()}</div>
        ` : ''}
      </div>
      <style>
        @keyframes pulse {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      </style>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function FlightMarker({ 
  flight, 
  isSelected, 
  onClick,
  onMouseOver,
  onMouseLeave
}: { 
  flight: Flight; 
  isSelected: boolean; 
  onClick: () => void;
  onMouseOver?: () => void;
  onMouseLeave?: () => void;
}) {
  if (flight.latitude === null || flight.longitude === null) return null;

  const icon = createPlaneIcon(flight.trueTrack, flight.barometricAltitude, isSelected, flight.callsign);

  return (
    <Marker
      position={[flight.latitude, flight.longitude]}
      icon={icon}
      eventHandlers={{
        click: onClick,
        mouseover: onMouseOver,
        mouseout: onMouseLeave,
      }}
    />
  );
}

function FlightPath({ 
  flight, 
  showTrail 
}: { 
  flight: Flight; 
  showTrail: boolean;
}) {
  const hasValidPosition = flight.latitude !== null && flight.longitude !== null;
  if (!hasValidPosition) return null;

  const history = flight.positionHistory || [];
  const color = getAltitudeColor(flight.barometricAltitude);

  if (history.length < 2) return null;

  const positions = history.map(p => [p.latitude, p.longitude] as [number, number]);

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color: color,
        weight: 2,
        opacity: showTrail ? 0.7 : 0.15,
        lineCap: 'round',
        lineJoin: 'round',
      }}
    />
  );
}

function MapEventsHandler({ onBoundsChange }: { onBoundsChange: (bounds: LatLngBounds) => void }) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
    zoomend: () => onBoundsChange(map.getBounds()),
  });
  return null;
}

function MapController({ selectedFlight }: { selectedFlight: Flight | null }) {
  const map = useMap();
  const prevFlightRef = useRef<string | null>(null);
  
  useEffect(() => {
    if (selectedFlight?.latitude && selectedFlight?.longitude) {
      if (prevFlightRef.current !== selectedFlight.icao24) {
        prevFlightRef.current = selectedFlight.icao24;
        map.flyTo([selectedFlight.latitude, selectedFlight.longitude], 6, {
          duration: 1,
        });
      }
    }
  }, [selectedFlight, map]);
  
  return null;
}

export default function FlightMapInner({ 
  flights, 
  selectedFlight, 
  onFlightSelect,
  onFlightHover
}: FlightMapInnerProps) {
  const { mapStyle, setMapStyle, trailDuration, setTrailDuration, iconSize, setIconSize } = useFlightStore();
  const [flightLimit, setFlightLimit] = useState(500);
  const [viewportBounds, setViewportBounds] = useState<LatLngBounds | null>(null);
  const [showAllTrails, setShowAllTrails] = useState(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initLeaflet();
    }
  }, []);

  const validFlights = useMemo(() => 
    flights.filter(f => f.latitude !== null && f.longitude !== null),
    [flights]
  );

  const handleBoundsChange = useCallback((bounds: LatLngBounds) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setViewportBounds(bounds);
    }, 500);
  }, []);

  const filteredFlights = useMemo(() => {
    let result = validFlights;
    
    if (viewportBounds) {
      result = result.filter(f => 
        f.latitude !== null && f.longitude !== null && 
        viewportBounds.contains([f.latitude!, f.longitude!])
      );
    }
    
    return result.slice(0, flightLimit);
  }, [validFlights, viewportBounds, flightLimit]);

  const currentStyle = MAP_STYLES[mapStyle];

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[20, 0]}
        zoom={3}
        scrollWheelZoom={true}
        className="h-full w-full"
        style={{ background: '#0a0a0f' }}
      >
        <TileLayer
          attribution={currentStyle.attribution}
          url={currentStyle.url}
        />
        
        <MapEventsHandler onBoundsChange={handleBoundsChange} />
        <MapController selectedFlight={selectedFlight} />

        {filteredFlights.map((flight) => (
          <FlightPath 
            key={`path-${flight.icao24}`}
            flight={flight}
            showTrail={showAllTrails || selectedFlight?.icao24 === flight.icao24}
          />
        ))}

        {filteredFlights.map((flight) => (
          <FlightMarker
            key={flight.icao24}
            flight={flight}
            isSelected={selectedFlight?.icao24 === flight.icao24}
            onClick={() => onFlightSelect(flight)}
            onMouseOver={() => onFlightHover(flight)}
            onMouseLeave={() => onFlightHover(null)}
          />
        ))}
      </MapContainer>

      {/* FR24-style Top Controls */}
      <div className="absolute top-4 left-4 z-[1000] glass rounded-lg p-3 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-cyan-400 font-semibold">FLIGHT LIMIT</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="50000"
            step="100"
            value={flightLimit}
            onChange={(e) => setFlightLimit(Number(e.target.value))}
            className="w-32 h-1.5 bg-cyan-500/20 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <span className="text-xs font-mono text-cyan-400 min-w-[40px]">
            {flightLimit.toLocaleString()}
          </span>
        </div>
        
        <div className="border-t border-cyan-500/20 pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-cyan-400 font-semibold">TRAILS</span>
          </div>
          <div className="flex gap-1">
            {([5, 15, 30, 60] as const).map((dur) => (
              <button
                key={dur}
                onClick={() => setTrailDuration(dur)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  trailDuration === dur 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                    : 'text-muted-foreground hover:bg-white/5'
                }`}
              >
                {dur}m
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllTrails}
              onChange={(e) => setShowAllTrails(e.target.checked)}
              className="w-3 h-3 accent-cyan-400"
            />
            <span className="text-xs text-muted-foreground">Show all trails</span>
          </label>
        </div>

        <div className="border-t border-cyan-500/20 pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-cyan-400 font-semibold">ICON SIZE</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="16"
              max="48"
              step="4"
              value={iconSize}
              onChange={(e) => setIconSize(Number(e.target.value))}
              className="w-32 h-1.5 bg-cyan-500/20 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="text-xs font-mono text-cyan-400 min-w-[30px]">
              {iconSize}
            </span>
          </div>
        </div>

        {viewportBounds && (
          <div className="border-t border-cyan-500/20 pt-2">
            <div className="text-[10px] text-muted-foreground">
              <span className="text-cyan-400">{filteredFlights.length.toLocaleString()}</span> of{' '}
              <span>{validFlights.length.toLocaleString()}</span> flights in view
            </div>
          </div>
        )}
      </div>

      {/* Map Style Buttons - FR24 style */}
      <div className="absolute top-4 right-4 z-[1000] glass rounded-lg p-2 flex flex-col gap-1">
        <button
          onClick={() => setMapStyle('dark')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'dark' 
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]' 
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          🗺️ MAP
        </button>
        <button
          onClick={() => setMapStyle('satellite')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'satellite' 
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]' 
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          🌍 SAT
        </button>
        <button
          onClick={() => setMapStyle('radar')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'radar' 
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]' 
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          📡 RADAR
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] glass rounded-lg p-3 text-xs">
        <div className="text-muted-foreground mb-2 font-semibold">ALTITUDE</div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#00f0ff] shadow-[0_0_6px_#00f0ff]" />
            <span>&gt;35,000 ft (High)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#10b981] shadow-[0_0_6px_#10b981]" />
            <span>20,000-35,000 ft</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#f59e0b] shadow-[0_0_6px_#f59e0b]" />
            <span>10,000-20,000 ft</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444] shadow-[0_0_6px_#ef4444]" />
            <span>&lt;10,000 ft (Low)</span>
          </div>
        </div>
      </div>

      {/* Data Source Info */}
      <div className="absolute bottom-4 right-4 z-[1000] glass rounded-lg px-3 py-1.5 text-[10px] text-muted-foreground">
        Data: <span className="text-cyan-400">OpenSky Network</span>
      </div>
    </div>
  );
}
