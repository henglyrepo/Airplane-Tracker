# AGENTS.md - Airplane Tracker Development Guide

## Build / Lint / Test Commands

### Available Commands
```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Running a Single Test
**Note**: This project currently has no test framework configured. To add tests:
```bash
# Install Jest or Vitest
npm install -D vitest @vitejs/plugin-react

# Run tests
npx vitest
```

---

## Code Style Guidelines

### TypeScript
- **Strict Mode**: Enabled in `tsconfig.json` - all types must be explicit
- Use `interface` over `type` for object shapes
- Prefer explicit return types for utility functions

### Imports
Organize imports in this order:
1. External libraries (React, Three.js, Framer Motion)
2. @/ path aliases (project modules)
3. Relative imports

Example:
```typescript
import { useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { useFlightStore, type Flight } from '@/lib/store/flight-store';
import Globe from '@/components/globe/globe';
import ParticleBackground from '@/components/ui/particle-background';
```

### Components
- **Naming**: PascalCase for components (e.g., `FlightDetailsPanel`)
- **File Naming**: kebab-case for files (e.g., `flight-details-panel.tsx`)
- **Exports**: Use named exports for components
- **Client Components**: Add `'use client'` directive at top for any component using:
  - React hooks (`useState`, `useEffect`, etc.)
  - Browser APIs
  - `framer-motion`
  - `react-three-fiber`

### Naming Conventions
| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `StatCard` |
| Functions | camelCase | `fetchFlights` |
| Variables | camelCase | `filteredFlights` |
| Interfaces | PascalCase | `FlightProps` |
| Constants | UPPER_SNAKE | `GLOBE_RADIUS` |

### Error Handling
- Always use try/catch for async operations
- Return typed errors
- Display user-friendly error messages in UI

Example:
```typescript
try {
  const response = await fetch('/api/flights');
  if (!response.ok) {
    throw new Error(`Failed to fetch: ${response.statusText}`);
  }
  const data = await response.json();
  setFlights(data);
} catch (error) {
  setError(error instanceof Error ? error.message : 'Unknown error');
}
```

### Tailwind CSS
- Use semantic class names for readability
- Custom colors: `text-cyan-400`, `bg-purple-500`, etc.
- Glassmorphism: Use `.glass` class for frosted glass effect
- Glow effects: `.glow-cyan`, `.text-glow-cyan`

### 3D Components (React Three Fiber)
- Dynamic import with `ssr: false` for Three.js components
- Always wrap in `<Suspense>` with fallback
- Clean up resources in `useEffect` cleanup functions

Example:
```typescript
const Globe = dynamic(() => import('@/components/globe/globe'), {
  ssr: false,
  loading: () => <div>Loading...</div>,
});
```

---

## Project Structure

```
airplane-tracker/
├── app/
│   ├── api/
│   │   └── flights/route.ts    # OpenSky API proxy
│   ├── globals.css             # Dark theme CSS
│   ├── layout.tsx
│   └── page.tsx               # Main page with 3D globe
├── components/
│   ├── globe/                 # React Three Fiber 3D components
│   │   ├── earth.tsx          # 3D Earth with atmosphere
│   │   ├── globe.tsx          # Main globe container
│   │   └── flight-markers.tsx # Flight position markers
│   ├── ui/                    # Reusable UI components
│   │   ├── particle-background.tsx
│   │   ├── stat-card.tsx
│   │   └── flight-details-panel.tsx
│   ├── header.tsx
│   └── stats-cards.tsx
├── lib/
│   ├── store/
│   │   └── flight-store.ts   # Zustand state management
│   └── utils.ts
└── tailwind.config.ts
```

---

## Key Patterns

### Zustand Store
```typescript
import { create } from 'zustand';

interface FlightStore {
  flights: Flight[];
  loading: boolean;
  error: string | null;
  fetchFlights: () => Promise<void>;
}

export const useFlightStore = create<FlightStore>((set) => ({
  flights: [],
  loading: false,
  error: null,
  fetchFlights: async () => {
    set({ loading: true });
    // ... fetch logic
  },
}));
```

### Framer Motion Animations
```typescript
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

### Glass Effect Classes
```html
<div class="glass glass-hover rounded-xl border border-cyan-500/20">
  Content
</div>
```

---

## Development Tips

1. **3D Globe**: Uses `react-three-fiber` - rotate by dragging, zoom with scroll
2. **Flight Selection**: Click any marker to see flight details panel
3. **Auto-refresh**: Data updates every 30 seconds automatically
4. **Search**: Filter flights by country, callsign, or ICAO24 address

---

## Dependencies

### Core
- `next` - React framework with App Router
- `react` / `react-dom` - v19
- `typescript` - Strict mode enabled

### 3D & Animation
- `three` - 3D library
- `@react-three/fiber` - React renderer for Three.js
- `@react-three/drei` - Useful helpers for R3F
- `framer-motion` - UI animations

### UI
- `tailwindcss` - Styling
- `shadcn/ui` - Component patterns (Card, Button, Input, etc.)
- `lucide-react` - Icons

### State & Data
- `zustand` - Lightweight state management
- `axios` - HTTP client (for API calls)
- `leaflet` - Map library (legacy, being replaced)

---

## Known Limitations

- No test framework configured
- Mobile 3D performance may vary
- OpenSky API has rate limits
- No persistent storage (all data is in-memory)
