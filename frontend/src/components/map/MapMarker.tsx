import React from 'react';
import { getCategoryColor, getCategoryIcon } from '@/lib/utils';

interface MapMarkerProps {
  category?: string;
  isSelected?: boolean;
  onClick?: () => void;
}

export function MapMarker({ category = 'other', isSelected, onClick }: MapMarkerProps) {
  const color = getCategoryColor(category);

  return (
    <button
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white shadow-lg transition-all hover:scale-110 ${
        isSelected ? 'scale-110 ring-2 ring-wanderly-500' : ''
      }`}
      style={{ backgroundColor: color }}
    >
      <span className="text-xs">{getCategoryIcon(category)}</span>
    </button>
  );
}
