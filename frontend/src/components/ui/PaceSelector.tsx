import React from 'react';
import { cn } from '@/lib/utils';
import { FiSun, FiZap, FiWind } from 'react-icons/fi';

interface PaceSelectorProps {
  value: 'relaxed' | 'moderate' | 'intense';
  onChange: (value: 'relaxed' | 'moderate' | 'intense') => void;
}

const PACE_OPTIONS = [
  {
    id: 'relaxed' as const,
    label: 'Relaxed',
    description: 'Leisurely pace with plenty of free time',
    icon: FiSun,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-950/30',
    border: 'border-green-200 dark:border-green-800',
  },
  {
    id: 'moderate' as const,
    label: 'Moderate',
    description: 'Balanced schedule with key attractions',
    icon: FiWind,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800',
  },
  {
    id: 'intense' as const,
    label: 'Intense',
    description: 'Packed schedule, see everything possible',
    icon: FiZap,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    border: 'border-red-200 dark:border-red-800',
  },
];

export function PaceSelector({ value, onChange }: PaceSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="label">Travel Pace</label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PACE_OPTIONS.map((pace) => {
          const isSelected = value === pace.id;
          const Icon = pace.icon;
          return (
            <button
              key={pace.id}
              type="button"
              onClick={() => onChange(pace.id)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all',
                isSelected
                  ? `${pace.border} ${pace.bg} ring-2 ring-offset-1 ring-${pace.id === 'relaxed' ? 'green' : pace.id === 'moderate' ? 'amber' : 'red'}-500`
                  : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600'
              )}
            >
              <Icon className={cn('h-6 w-6', isSelected ? pace.color : 'text-gray-400')} />
              <div>
                <p
                  className={cn(
                    'text-sm font-semibold',
                    isSelected ? pace.color : 'text-gray-900 dark:text-white'
                  )}
                >
                  {pace.label}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                  {pace.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
