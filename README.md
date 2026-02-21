# Airplane Tracker

A real-time airplane tracking application built with Next.js that displays live flight data from the OpenSky Network on an interactive map.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **Real-time Flight Data** - Displays live aircraft positions from OpenSky Network
- **Interactive Map** - Leaflet-based map with zoomable flight markers
- **Flight Statistics** - View total flights, flights in air, average altitude, and speed
- **Country Filtering** - Filter flights by origin country
- **Auto-refresh** - Data updates automatically every 30 seconds
- **Responsive Design** - Works on desktop and mobile devices
- **Dark Mode Support** - Built with shadcn/ui for theming

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: Zustand
- **Maps**: Leaflet + React Leaflet
- **Data Source**: OpenSky Network API

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/henglyrepo/Airplane-Tracker.git
cd Airplane-Tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
airplane-tracker/
├── app/
│   ├── api/
│   │   └── flights/
│   │       └── route.ts       # OpenSky API proxy
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main page
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── map/                   # Leaflet map components
│   ├── flight-list.tsx        # Flight list component
│   ├── header.tsx             # Header component
│   └── stats-cards.tsx        # Statistics cards
├── lib/
│   ├── store/
│   │   └── flight-store.ts    # Zustand state management
│   └── utils.ts               # Utility functions
├── public/
│   ├── leaflet/               # Leaflet assets
│   └── airplane-icon.svg      # Custom airplane marker
├── tailwind.config.ts         # Tailwind configuration
├── next.config.ts             # Next.js configuration
└── package.json               # Dependencies
```

## API Integration

This project uses the [OpenSky Network API](https://opensky-network.org/) to fetch real-time flight data. The API provides:

- Aircraft identification (ICAO 24-bit address)
- Call sign and origin country
- Position (latitude, longitude)
- Altitude (barometric and geometric)
- Velocity and heading
- Ground status

### API Route

The `/api/flights` endpoint proxies requests to OpenSky and transforms the data for the frontend.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [OpenSky Network](https://opensky-network.org/) - Real-time air traffic data
- [OpenStreetMap](https://www.openstreetmap.org/) - Map tiles
- [Leaflet](https://leafletjs.com/) - Interactive mapping library
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Next.js](https://nextjs.org/) - React framework

## Disclaimer

This application is for demonstration purposes only. Flight data is provided by the OpenSky Network community and may not be accurate or complete. Do not use this data for navigation or safety purposes.
