import React from 'react';
import { motion } from 'motion/react';

interface ConfidenceBarProps {
  label: string;
  value: number;
  type: 'genuine' | 'spammer';
  isLoading?: boolean;
}

export function ConfidenceBar({ label, value, type, isLoading = false }: ConfidenceBarProps) {
  // Use brand colors: accent (teal) for Genuine, danger (red) for Spammer
  const color = type === 'genuine' ? 'bg-accent' : 'bg-danger';
  const textColor = type === 'genuine' ? 'text-accent' : 'text-danger';
  
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-text-secondary">{label}</span>
        <span className={`text-sm font-semibold ${textColor}`}>
          {isLoading ? '...' : `${value}%`}
        </span>
      </div>
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        {isLoading ? (
          <div className="h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-shimmer" />
        ) : (
          <motion.div
            className={`h-full ${color} relative overflow-hidden rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Subtle striped animation for confidence bars */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-slide" />
          </motion.div>
        )}
      </div>
    </div>
  );
}

