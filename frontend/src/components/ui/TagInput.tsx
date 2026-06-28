import React from 'react';
import { cn } from '@/lib/utils';
import { FiX } from 'react-icons/fi';

interface TagInputProps {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  max?: number;
}

export function TagInput({ options, selected, onChange, max = 10 }: TagInputProps) {
  const toggleTag = (tag: string) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else if (selected.length < max) {
      onChange([...selected, tag]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleTag(option)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all',
                isSelected
                  ? 'border-wanderly-500 bg-wanderly-50 text-wanderly-700 dark:border-wanderly-600 dark:bg-wanderly-950 dark:text-wanderly-300'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:bg-gray-700'
              )}
            >
              {option}
            </button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
            Selected ({selected.length}/{max})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selected.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-wanderly-100 px-2.5 py-1 text-xs font-medium text-wanderly-800 dark:bg-wanderly-900 dark:text-wanderly-200"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-wanderly-200 dark:hover:bg-wanderly-800"
                >
                  <FiX className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
