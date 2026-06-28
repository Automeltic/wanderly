import React from 'react';
import { Draggable } from 'react-beautiful-dnd';
import { formatTime, formatCurrency, getCategoryColor, getCategoryIcon } from '@/lib/utils';
import { FiClock, FiDollarSign, FiMapPin, FiBookmark, FiBookOpen, FiGripVertical } from 'react-icons/fi';

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    description?: string;
    time?: string;
    duration?: number;
    cost?: number;
    currency?: string;
    category?: string;
    location?: { lat: number; lng: number; address?: string };
    isHiddenGem?: boolean;
    tags?: string[];
    bookingUrl?: string;
  };
  index: number;
  onBookmark?: (activityId: string) => void;
  isBookmarked?: boolean;
}

export function ActivityCard({ activity, index, onBookmark, isBookmarked }: ActivityCardProps) {
  return (
    <Draggable draggableId={activity.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`group rounded-lg border border-gray-100 bg-white p-3 transition-all dark:border-gray-700 dark:bg-gray-800/50 ${
            snapshot.isDragging
              ? 'shadow-lg ring-2 ring-wanderly-500 dark:ring-wanderly-400'
              : 'hover:border-gray-200 hover:shadow-sm dark:hover:border-gray-600'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              {...provided.dragHandleProps}
              className="mt-0.5 flex-shrink-0 cursor-grab text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gray-600"
            >
              <FiGripVertical className="h-4 w-4" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {activity.category && (
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs"
                      style={{ backgroundColor: getCategoryColor(activity.category) + '20' }}
                    >
                      <span className="text-xs">{getCategoryIcon(activity.category)}</span>
                    </span>
                  )}
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {activity.title}
                  </h4>
                </div>
                {onBookmark && (
                  <button
                    onClick={() => onBookmark(activity.id)}
                    className={`flex-shrink-0 rounded-lg p-1 transition-colors ${
                      isBookmarked
                        ? 'text-wanderly-600 hover:text-wanderly-700'
                        : 'text-gray-300 hover:text-gray-500 dark:text-gray-600 dark:hover:text-gray-400'
                    }`}
                  >
                    <FiBookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                )}
              </div>

              {activity.description && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                  {activity.description}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
                {activity.time && (
                  <span className="flex items-center gap-1">
                    <FiClock className="h-3 w-3" />
                    {formatTime(activity.time)}
                  </span>
                )}
                {activity.duration && (
                  <span>{activity.duration} min</span>
                )}
                {activity.cost !== undefined && activity.cost > 0 && (
                  <span className="flex items-center gap-1">
                    <FiDollarSign className="h-3 w-3" />
                    {formatCurrency(activity.cost, activity.currency)}
                  </span>
                )}
                {activity.location?.address && (
                  <span className="flex items-center gap-1 truncate max-w-[150px]">
                    <FiMapPin className="h-3 w-3 flex-shrink-0" />
                    {activity.location.address}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {activity.isHiddenGem && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                    <FiBookOpen className="h-3 w-3" />
                    Hidden Gem
                  </span>
                )}
                {activity.category && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: getCategoryColor(activity.category) + '20',
                      color: getCategoryColor(activity.category),
                    }}
                  >
                    {activity.category}
                  </span>
                )}
                {activity.tags?.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
