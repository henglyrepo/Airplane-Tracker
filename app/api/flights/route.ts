import { NextResponse } from 'next/server';

const OPENSKY_API_URL = 'https://opensky-network.org/api/states/all';

type OpenSkyState = [
  string,    // icao24
  string,    // callsign
  string,    // originCountry
  number,    // timePosition
  number,    // lastContact
  number,    // longitude
  number,    // latitude
  number,    // barometricAltitude
  boolean,   // onGround
  number,    // velocity
  number,    // trueTrack
  number,    // verticalRate
  number[],  // sensors
  number,    // geoAltitude
  string,    // squawk
  boolean,   // spi
  number,    // positionSource
  number     // category
];

interface OpenSkyResponse {
  time: number;
  states: OpenSkyState[] | null;
}

export async function GET() {
  try {
    const response = await fetch(OPENSKY_API_URL, {
      headers: {
        'User-Agent': 'AirplaneTracker/1.0',
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`OpenSky API error: ${response.statusText}`);
    }

    const data: OpenSkyResponse = await response.json();

    if (!data.states) {
      return NextResponse.json([]);
    }

    const flights = data.states.map((state) => ({
      icao24: state[0],
      callsign: state[1]?.trim() || null,
      originCountry: state[2],
      timePosition: state[3] || null,
      lastContact: state[4],
      longitude: state[5] ?? null,
      latitude: state[6] ?? null,
      barometricAltitude: state[7] ?? null,
      onGround: state[8],
      velocity: state[9] ?? null,
      trueTrack: state[10] ?? null,
      verticalRate: state[11] ?? null,
      sensors: state[12] ?? null,
      geoAltitude: state[13] ?? null,
      squawk: state[14] ?? null,
      spi: state[15],
      positionSource: state[16],
      category: state[17],
    }));

    return NextResponse.json(flights);
  } catch (error) {
    console.error('Error fetching flight data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch flight data' },
      { status: 500 }
    );
  }
}