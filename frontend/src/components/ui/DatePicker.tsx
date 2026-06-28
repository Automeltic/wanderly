import React from 'react';
import { FiCalendar } from 'react-icons/fi';

interface DatePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}

export function DatePicker({ startDate, endDate, onChange }: DatePickerProps) {
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      <label className="label">Travel Dates</label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="relative">
          <FiCalendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            value={startDate}
            min={today}
            onChange={(e) => {
              const newStart = e.target.value;
              if (endDate && newStart > endDate) {
                onChange(newStart, newStart);
              } else {
                onChange(newStart, endDate);
              }
            }}
            className="input-field pl-10"
            required
          />
        </div>
        <div className="relative">
          <FiCalendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            value={endDate}
            min={startDate || today}
            onChange={(e) => onChange(startDate, e.target.value)}
            className="input-field pl-10"
            required
          />
        </div>
      </div>
    </div>
  );
}
