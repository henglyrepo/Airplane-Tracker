'use client';

import { motion } from 'framer-motion';
import { Plane, Github, RefreshCw } from 'lucide-react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useFlightStore } from '@/lib/store/flight-store';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Header({ searchQuery, onSearchChange }: HeaderProps) {
  const { fetchFlights, loading, lastUpdated } = useFlightStore();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-40 glass border-b border-cyan-500/20"
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30">
              <Plane className="h-6 w-6 text-cyan-400 animate-pulse-glow rounded" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                Airplane Tracker
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Real-time Global Flight Monitoring
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search flights, countries..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 glass bg-transparent border-cyan-500/20 focus:border-cyan-500/50 placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchFlights()}
              disabled={loading}
              className="p-2 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-5 w-5 text-muted-foreground hover:text-cyan-400 transition-colors ${loading ? 'animate-spin' : ''}`} />
            </button>
            <a
              href="https://github.com/henglyrepo/Airplane-Tracker"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Github className="h-5 w-5 text-muted-foreground hover:text-cyan-400 transition-colors" />
            </a>
            {lastUpdated && (
              <span className="text-xs text-muted-foreground hidden md:block">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
