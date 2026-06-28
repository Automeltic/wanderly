import React from 'react';
import * as Slider from '@radix-ui/react-slider';
import { formatCurrency } from '@/lib/utils';

interface BudgetSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function BudgetSlider({
  value,
  onChange,
  min = 500,
  max = 10000,
  step = 100,
}: BudgetSliderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="label mb-0">Budget</label>
        <span className="text-lg font-semibold text-wanderly-600 dark:text-wanderly-400">
          {formatCurrency(value)}
        </span>
      </div>

      <Slider.Root
        className="relative flex h-6 w-full touch-none items-center"
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={min}
        max={max}
        step={step}
      >
        <Slider.Track className="relative h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
          <Slider.Range className="absolute h-full rounded-full bg-wanderly-500" />
        </Slider.Track>
        <Slider.Thumb
          className="block h-5 w-5 rounded-full border-2 border-wanderly-600 bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-wanderly-500 focus:ring-offset-2 dark:bg-gray-900"
          aria-label="Budget"
        />
      </Slider.Root>

      <div className="flex justify-between text-xs text-gray-400">
        <span>{formatCurrency(min)}</span>
        <span>{formatCurrency(max)}</span>
      </div>

      <div className="flex gap-2">
        {[
          { label: 'Budget', value: 1000 },
          { label: 'Moderate', value: 3000 },
          { label: 'Luxury', value: 6000 },
          { label: 'Premium', value: 10000 },
        ].map((preset) => (
          <button
            key={preset.label}
            onClick={() => onChange(preset.value)}
            className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-all ${
              value === preset.value
                ? 'border-wanderly-500 bg-wanderly-50 text-wanderly-700 dark:bg-wanderly-950 dark:text-wanderly-300'
                : 'border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
