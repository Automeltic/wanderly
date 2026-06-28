import React from 'react';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { ITINERARY } from '@/graphql/queries';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { DayTimeline } from '@/components/itinerary/DayTimeline';
import { MapView } from '@/components/map/MapView';
import { formatDate, formatCurrency } from '@/lib/utils';
import { FiCalendar, FiDollarSign, FiZap, FiMapPin, FiCompass } from 'react-icons/fi';

export default function SharedItineraryPage() {
  const router = useRouter();
  const { shareId } = router.query;

  const { data, loading, error } = useQuery(ITINERARY, {
    variables: { id: shareId },
    skip: !shareId,
  });

  if (loading) return <LoadingSpinner text="Loading shared itinerary..." />;

  if (error || !data?.itinerary) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <FiCompass className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
            Itinerary not found
          </p>
          <p className="mt-1 text-sm text-gray-500">
            This itinerary may have been deleted or the link is invalid.
          </p>
        </div>
      </div>
    );
  }

  const itinerary = data.itinerary;
  const allActivities = itinerary.days.flatMap((d: any) => d.activities || []);
  const totalCost = allActivities.reduce((sum: number, a: any) => sum + (a.cost || 0), 0);

  const mapActivities = allActivities
    .filter((a: any) => a.place)
    .map((a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      startTime: a.startTime,
      cost: a.cost,
      category: a.category,
      location: a.place ? { lat: a.place.latitude, lng: a.place.longitude, address: a.place.address } : undefined,
    }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <FiCompass className="h-4 w-4 text-wanderly-600" />
          <span>Shared Itinerary</span>
        </div>
        <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
          {itinerary.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <FiMapPin className="h-4 w-4" />
            {itinerary.destination}
          </span>
          <span className="flex items-center gap-1">
            <FiCalendar className="h-4 w-4" />
            {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
          </span>
          <span className="flex items-center gap-1">
            <FiDollarSign className="h-4 w-4" />
            {formatCurrency(itinerary.budget)}
          </span>
          <span className="flex items-center gap-1">
            <FiZap className="h-4 w-4" />
            <span className="capitalize">{itinerary.pace} pace</span>
          </span>
        </div>
        {itinerary.owner && (
          <p className="mt-2 text-sm text-gray-400">
            Created by {itinerary.owner.displayName}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <DayTimeline days={itinerary.days} itineraryId={itinerary.id} />
        </div>
        <div className="lg:w-[400px] xl:w-[500px]">
          <div className="sticky top-20">
            <div className="card p-0 overflow-hidden">
              <MapView
                activities={mapActivities}
              />
            </div>
            <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Trip Summary</h3>
              <div className="mt-2 space-y-1 text-sm text-gray-500 dark:text-gray-400">
                <p>{itinerary.days.length} days</p>
                <p>{allActivities.length} activities</p>
                <p>Total estimated cost: {formatCurrency(totalCost)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
