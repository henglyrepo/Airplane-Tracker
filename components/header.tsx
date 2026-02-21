'use client';

import { Button } from '@/components/ui/button';
import { RefreshCw, Globe } from 'lucide-react';
import { useFlightStore } from '@/lib/store/flight-store';

export default function Header() {
  const { fetchFlights, loading, lastUpdated } = useFlightStore();

  const handleRefresh = () => {
    fetchFlights();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Globe className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-xl font-bold">Airplane Tracker</h1>
            <p className="text-sm text-muted-foreground">
              Real-time flight tracking around the world
              {lastUpdated && (
                <span className="ml-2">
                  • Last updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            onClick={handleRefresh}
            disabled={loading}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          <Button size="sm">Live Mode</Button>
        </div>
      </div>
    </header>
  );
}