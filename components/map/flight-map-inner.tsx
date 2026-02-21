'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Flight } from '@/lib/store/flight-store';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/marker-icon-2x.png',
  iconUrl: '/leaflet/images/marker-icon.png',
  shadowUrl: '/leaflet/images/marker-shadow.png',
});

const customIcon = new Icon({
  iconUrl: '/airplane-icon.svg',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

interface FlightMapInnerProps {
  flights: Flight[];
}

export default function FlightMapInner({ flights }: FlightMapInnerProps) {
  const validFlights = flights.filter(
    (flight) => flight.latitude !== null && flight.longitude !== null
  );

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden border">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validFlights.map((flight) => (
          <Marker
            key={flight.icao24}
            position={[flight.latitude!, flight.longitude!]}
            icon={customIcon}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{flight.callsign || 'Unknown'}</p>
                <p>Origin: {flight.originCountry}</p>
                {flight.barometricAltitude && (
                  <p>Altitude: {Math.round(flight.barometricAltitude)} m</p>
                )}
                {flight.velocity && (
                  <p>Speed: {Math.round(flight.velocity * 3.6)} km/h</p>
                )}
                {flight.trueTrack && (
                  <p>Heading: {Math.round(flight.trueTrack)}°</p>
                )}
                {flight.onGround && <p className="text-amber-600">On Ground</p>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
