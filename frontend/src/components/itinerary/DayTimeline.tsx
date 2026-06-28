import React from 'react';
import { DragDropContext, Droppable, type DropResult } from 'react-beautiful-dnd';
import { DayCard } from './DayCard';
import { useItinerary } from '@/hooks/useItinerary';
import toast from 'react-hot-toast';

interface DayTimelineProps {
  days: any[];
  itineraryId: string;
}

export function DayTimeline({ days, itineraryId }: DayTimelineProps) {
  const { reorderActivities } = useItinerary(itineraryId);

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const day = days.find((d: any) => d.id === destination.droppableId);
    if (!day) return;

    const activityIds = [...day.activities.map((a: any) => a.id)];
    const [removed] = activityIds.splice(source.index, 1);
    activityIds.splice(destination.index, 0, removed);

    try {
      await reorderActivities(destination.droppableId, activityIds);
      toast.success('Activity reordered');
    } catch {
      toast.error('Failed to reorder activities');
    }
  };

  const sortedDays = [...days].sort((a: any, b: any) => a.dayNumber - b.dayNumber);

  return (
    <div className="relative">
      <div className="absolute left-[23px] top-0 h-full w-0.5 bg-gray-200 dark:bg-gray-700" />

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="days" type="day">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-6">
              {sortedDays.map((day: any, index: number) => (
                <div key={day.id} className="relative pl-12">
                  <div className="absolute left-[15px] top-5 h-4 w-4 rounded-full border-2 border-wanderly-500 bg-white dark:bg-gray-950" />
                  <DayCard day={day} index={index} />
                </div>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
