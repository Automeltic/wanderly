import React from 'react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import { ActivityCard } from './ActivityCard';
import { formatDate } from '@/lib/utils';
import { FiPlus, FiEdit2 } from 'react-icons/fi';

interface DayCardProps {
  day: {
    id: string;
    date: string;
    dayNumber: number;
    notes?: string;
    activities: any[];
  };
  index: number;
  onAddActivity?: (dayId: string) => void;
  onEditNotes?: (dayId: string) => void;
}

export function DayCard({ day, index, onAddActivity, onEditNotes }: DayCardProps) {
  return (
    <Draggable draggableId={day.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all dark:border-gray-800 dark:bg-gray-900 ${
            snapshot.isDragging ? 'shadow-lg ring-2 ring-wanderly-500' : ''
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                {...provided.dragHandleProps}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-wanderly-100 text-sm font-bold text-wanderly-700 dark:bg-wanderly-900 dark:text-wanderly-300"
              >
                {day.dayNumber}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Day {day.dayNumber}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(day.date, 'EEE, MMM d')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {onEditNotes && (
                <button
                  onClick={() => onEditNotes(day.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                >
                  <FiEdit2 className="h-3.5 w-3.5" />
                </button>
              )}
              {onAddActivity && (
                <button
                  onClick={() => onAddActivity(day.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-wanderly-600 dark:hover:bg-gray-800 dark:hover:text-wanderly-400"
                >
                  <FiPlus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {day.notes && (
            <p className="mb-3 text-sm text-gray-500 italic dark:text-gray-400">
              {day.notes}
            </p>
          )}

          <Droppable droppableId={day.id} type="activity">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-2 min-h-[60px] rounded-lg p-2 -mx-2 transition-colors ${
                  snapshot.isDraggingOver ? 'bg-wanderly-50 dark:bg-wanderly-950/30' : ''
                }`}
              >
                {day.activities.map((activity, idx) => (
                  <ActivityCard key={activity.id} activity={activity} index={idx} />
                ))}
                {provided.placeholder}
                {day.activities.length === 0 && (
                  <p className="py-4 text-center text-xs text-gray-400 dark:text-gray-500">
                    Drop activities here or add a new one
                  </p>
                )}
              </div>
            )}
          </Droppable>
        </div>
      )}
    </Draggable>
  );
}
