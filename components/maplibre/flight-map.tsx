'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Flight, useFlightStore } from '@/lib/store/flight-store';

interface FlightMapLibreProps {
  flights: Flight[];
  selectedFlight: Flight | null;
  onFlightSelect: (flight: Flight | null) => void;
  onFlightHover: (flight: Flight | null) => void;
}

type MapStyle = 'dark' | 'satellite' | 'radar';

const MAP_STYLES: Record<MapStyle, string> = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  satellite: 'https://basemaps.cartocdn.com/gl/satellite-streets-gl-style/style.json',
  radar: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
};

function getAltitudeColor(altitude: number | null): string {
  if (altitude === null) return '#6b7280';
  if (altitude > 35000) return '#00f0ff';
  if (altitude > 20000) return '#10b981';
  if (altitude > 10000) return '#f59e0b';
  return '#ef4444';
}

function createPlaneElement(heading: number | null, altitude: number | null, isSelected: boolean): HTMLElement {
  const color = getAltitudeColor(altitude);
  const rotation = heading !== null ? heading : 0;
  const size = isSelected ? 48 : 32;

  const el = document.createElement('div');
  el.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(${rotation - 45}deg);
    transition: transform 0.3s ease;
    cursor: pointer;
  `;

  if (isSelected) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: absolute;
      width: ${size + 20}px;
      height: ${size + 20}px;
      border-radius: 50%;
      background: ${color}20;
      border: 2px solid ${color};
      animation: pulse 1.5s ease-out infinite;
    `;
    el.appendChild(glow);
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', color);
  svg.style.filter = `drop-shadow(0 0 ${isSelected ? 10 : 5}px ${color})`;
  svg.innerHTML = '<path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>';
  el.appendChild(svg);

  return el;
}

export default function FlightMapLibre({
  flights,
  selectedFlight,
  onFlightSelect,
  onFlightHover
}: FlightMapLibreProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const initialized = useRef(false);

  const { mapStyle, setMapStyle, trailDuration, setTrailDuration, iconSize, setIconSize } = useFlightStore();
  const [flightLimit, setFlightLimit] = useState(500);
  const [showAllTrails, setShowAllTrails] = useState(true);

  const validFlights = useMemo(() =>
    flights.filter(f => f.latitude !== null && f.longitude !== null),
    [flights]
  );

  const filteredFlights = useMemo(() => {
    return validFlights.slice(0, flightLimit);
  }, [validFlights, flightLimit]);

  useEffect(() => {
    if (!mapContainer.current || map.current || initialized.current) return;
    initialized.current = true;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLES[mapStyle],
      center: [0, 20],
      zoom: 3,
      attributionControl: false,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    map.current.on('load', () => {
      map.current?.addSource('flight-trails', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });

      map.current?.addLayer({
        id: 'flight-trails-line',
        type: 'line',
        source: 'flight-trails',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2,
          'line-opacity': 0.7
        }
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
      initialized.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map.current) return;
    map.current.setStyle(MAP_STYLES[mapStyle]);
  }, [mapStyle]);

  useEffect(() => {
    if (!map.current) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    filteredFlights.forEach((flight) => {
      if (flight.latitude === null || flight.longitude === null) return;

      const isSelected = selectedFlight?.icao24 === flight.icao24;
      const el = createPlaneElement(flight.trueTrack, flight.barometricAltitude, isSelected);

      el.addEventListener('click', () => onFlightSelect(flight));
      el.addEventListener('mouseenter', () => onFlightHover(flight));
      el.addEventListener('mouseleave', () => onFlightHover(null));

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([flight.longitude, flight.latitude])
        .addTo(map.current!);

      markersRef.current.set(flight.icao24, marker);
    });
  }, [filteredFlights, selectedFlight, onFlightSelect, onFlightHover]);

  useEffect(() => {
    if (!map.current) return;
    const source = map.current.getSource('flight-trails') as maplibregl.GeoJSONSource | undefined;
    if (!source) return;

    const features = filteredFlights
      .filter(f => f.positionHistory && f.positionHistory.length > 1)
      .map((flight) => {
        const color = getAltitudeColor(flight.barometricAltitude);
        const history = flight.positionHistory!.slice(-20);
        return {
          type: 'Feature' as const,
          properties: { color },
          geometry: {
            type: 'LineString' as const,
            coordinates: history.map(p => [p.longitude, p.latitude])
          }
        };
      });

    source.setData({
      type: 'FeatureCollection',
      features
    });
  }, [filteredFlights]);

  useEffect(() => {
    if (!map.current || !selectedFlight?.latitude || !selectedFlight?.longitude) return;
    map.current.flyTo({
      center: [selectedFlight.longitude, selectedFlight.latitude],
      zoom: 6,
      duration: 1000
    });
  }, [selectedFlight]);

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainer} className="h-full w-full" />

      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .maplibregl-ctrl-group {
          background: rgba(10, 10, 20, 0.9) !important;
          border: 1px solid rgba(0, 240, 255, 0.2) !important;
        }
        .maplibregl-ctrl-group button {
          background: transparent !important;
        }
        .maplibregl-ctrl-group button + button {
          border-top: 1px solid rgba(0, 240, 255, 0.1) !important;
        }
        .maplibregl-ctrl-icon {
          filter: invert(1);
        }
      `}</style>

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

        <div className="border-t border-cyan-500/20 pt-2">
          <div className="text-[10px] text-muted-foreground">
            <span className="text-cyan-400">{filteredFlights.length.toLocaleString()}</span> of{' '}
            <span>{validFlights.length.toLocaleString()}</span> flights
          </div>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-[1000] glass rounded-lg p-2 flex flex-col gap-1">
        <button
          onClick={() => setMapStyle('dark')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'dark'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          🗺️ MAP
        </button>
        <button
          onClick={() => setMapStyle('satellite')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'satellite'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          🌍 SAT
        </button>
        <button
          onClick={() => setMapStyle('radar')}
          className={`px-3 py-1.5 text-xs rounded transition-all ${
            mapStyle === 'radar'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'text-muted-foreground hover:bg-white/5'
          }`}
        >
          📡 RADAR
        </button>
      </div>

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

      <div className="absolute bottom-4 right-4 z-[1000] glass rounded-lg px-3 py-1.5 text-[10px] text-muted-foreground">
        Data: <span className="text-cyan-400">OpenSky Network</span>
      </div>
    </div>
  );
}
