'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  suffix?: string;
  color?: 'cyan' | 'purple' | 'green' | 'pink';
}

const colorMap = {
  cyan: {
    glow: 'shadow-[0_0_20px_rgba(0,240,255,0.3)]',
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
    gradient: 'from-cyan-500/20',
  },
  purple: {
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.3)]',
    text: 'text-purple-400',
    border: 'border-purple-500/30',
    gradient: 'from-purple-500/20',
  },
  green: {
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
    text: 'text-green-400',
    border: 'border-green-500/30',
    gradient: 'from-green-500/20',
  },
  pink: {
    glow: 'shadow-[0_0_20px_rgba(236,72,153,0.3)]',
    text: 'text-pink-400',
    border: 'border-pink-500/30',
    gradient: 'from-pink-500/20',
  },
};

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, isInView]);

  return (
    <span ref={ref}>
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function StatCard({ title, value, icon: Icon, suffix = '', color = 'cyan' }: StatCardProps) {
  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`glass glass-hover rounded-xl p-4 border ${colors.border} ${colors.glow} transition-all duration-300`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg bg-gradient-to-br ${colors.gradient} to-transparent`}>
          <Icon className={`h-5 w-5 ${colors.text}`} />
        </div>
        <div className={`h-1 w-12 rounded-full bg-gradient-to-r ${colors.gradient} to-transparent opacity-50`} />
      </div>
      
      <div className={`text-3xl font-bold ${colors.text} text-glow-cyan`}>
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
      
      <div className="text-sm text-muted-foreground mt-1">{title}</div>
    </motion.div>
  );
}
