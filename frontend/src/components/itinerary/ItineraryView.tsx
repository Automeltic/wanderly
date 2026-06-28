import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useItinerary } from '@/hooks/useItinerary';
import { useCollaboration } from '@/hooks/useCollaboration';
import { ITINERARY_UPDATED } from '@/graphql/subscriptions';
import { DayTimeline } from './DayTimeline';
import { MapView } from '@/components/map/MapView';
import { CollaborationBar } from '@/components/collaboration/CollaborationBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatDate, formatCurrency } from '@/lib/utils';
import { FiMap, FiList, FiShare2, FiTrash2, FiCalendar, FiDollarSign, FiZap } from 'react-icons/fi';
import toast from 'react-hot-toast';

export function ItineraryView() {
  const router = useRouter();
  const { id } = router.query;
  const { itinerary, loading, error, subscribeToMore, deleteItinerary } = useItinerary(id as string);
  const { onlineCollaborators, setEditing } = useCollaboration(id as string);
  const [viewMode, setViewMode] = React.useState<'list' | 'map'>('list');

  useEffect(() => {
    if (!id || !subscribeToMore) return;
    const unsub = subscribeToMore({
      document: ITINERARY_UPDATED,
      variables: { itineraryId: id },
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev;
        return { itinerary: subscriptionData.data.itineraryUpdated.itinerary };
      },
    });
    return () => unsub();
  }, [id, subscribeToMore]);

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900 dark:text-white">Itinerary not found</p>
          <p className="mt-1 text-sm text-gray-500">{error.message}</p>
          <button onClick={() => router.push('/dashboard')} className="btn-primary mt-4">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }
  if (!itinerary) return null;

  const allActivities = itinerary.days.flatMap((d: any) => d.activities || []);
  const totalCost = allActivities.reduce((sum: number, a: any) => sum + (a.cost || 0), 0);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this itinerary?')) {
      await deleteItinerary();
      toast.success('Itinerary deleted');
      router.push('/dashboard');
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/itinerary/${id}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied!');
  };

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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              {itinerary.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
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
                <span className="capitalize">{itinerary.pace.toLowerCase()} pace</span>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleShare} className="btn-secondary flex items-center gap-2 text-sm">
              <FiShare2 className="h-4 w-4" />
              Share
            </button>
            <button onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')} className="btn-secondary flex items-center gap-2 text-sm">
              {viewMode === 'list' ? <FiMap className="h-4 w-4" /> : <FiList className="h-4 w-4" />}
              {viewMode === 'list' ? 'Map' : 'List'}
            </button>
            <button onClick={handleDelete} className="btn-ghost text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950">
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <CollaborationBar collaborators={onlineCollaborators} />
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className={`flex-1 ${viewMode === 'map' ? 'hidden lg:block' : ''}`}>
          <DayTimeline days={itinerary.days} itineraryId={itinerary.id} />
        </div>
        <div className={`lg:w-[400px] xl:w-[500px] ${viewMode === 'list' ? 'hidden lg:block' : ''}`}>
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
