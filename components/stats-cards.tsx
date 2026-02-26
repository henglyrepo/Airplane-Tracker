'use client';

import { motion } from 'framer-motion';
import { Flight } from '@/lib/store/flight-store';
import StatCard from '@/components/ui/stat-card';
import { Plane, Globe, BarChart3, Zap } from 'lucide-react';

interface StatsCardsProps {
  flights: Flight[];
}

export default function StatsCards({ flights }: StatsCardsProps) {
  const flightsInAir = flights.filter((f) => !f.onGround);
  const flightsWithAltitude = flights.filter((f) => f.barometricAltitude !== null);
  const avgAltitude = flightsWithAltitude.length > 0
    ? flightsWithAltitude.reduce((sum, f) => sum + (f.barometricAltitude || 0), 0) / flightsWithAltitude.length
    : 0;

  const flightsWithSpeed = flights.filter((f) => f.velocity !== null);
  const avgSpeed = flightsWithSpeed.length > 0
    ? flightsWithSpeed.reduce((sum, f) => sum + (f.velocity || 0), 0) / flightsWithSpeed.length
    : 0;

  const stats = [
    {
      title: 'Total Flights',
      value: flights.length,
      icon: Plane,
      color: 'cyan' as const,
    },
    {
      title: 'Flights in Air',
      value: flightsInAir.length,
      icon: Globe,
      color: 'green' as const,
    },
    {
      title: 'Avg Altitude',
      value: Math.round(avgAltitude),
      icon: BarChart3,
      suffix: ' m',
      color: 'purple' as const,
    },
    {
      title: 'Avg Speed',
      value: Math.round(avgSpeed * 3.6),
      icon: Zap,
      suffix: ' km/h',
      color: 'pink' as const,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 * index }}
        >
          <StatCard {...stat} />
        </motion.div>
      ))}
    </motion.div>
  );
}
