import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { useItinerary } from '@/hooks/useItinerary';
import { useQuery } from '@apollo/client';
import { BOOKMARKS } from '@/graphql/queries';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, formatRelative } from '@/lib/utils';
import { useEffect } from 'react';
import { FiPlus, FiMapPin, FiCalendar, FiClock, FiBookmark, FiArrowRight } from 'react-icons/fi';

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { itineraries, loading: itinLoading } = useItinerary();
  const { data: bookmarksData, loading: bmLoading } = useQuery(BOOKMARKS);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/api/auth/signin');
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || itinLoading || bmLoading) return <LoadingSpinner text="Loading your dashboard..." />;
  if (!isAuthenticated) return null;

  const bookmarks = bookmarksData?.bookmarks || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your itineraries and bookmarks
          </p>
        </div>
        <Link href="/itinerary/new" className="btn-primary flex items-center gap-2">
          <FiPlus className="h-4 w-4" />
          New Itinerary
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Your Itineraries
        </h2>
        {(!itineraries || itineraries.length === 0) ? (
          <div className="mt-4">
            <EmptyState
              title="No itineraries yet"
              description="Create your first AI-powered itinerary to get started."
              action={
                <Link href="/itinerary/new" className="btn-primary">
                  Create Itinerary
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {itineraries.map((itin: any) => (
              <Link
                key={itin.id}
                href={`/itinerary/${itin.id}`}
                className="card group transition-all hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-wanderly-100 text-wanderly-600 dark:bg-wanderly-900 dark:text-wanderly-400">
                    <FiMapPin className="h-5 w-5" />
                  </div>
                  <FiArrowRight className="h-4 w-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gray-600" />
                </div>
                <h3 className="mt-3 font-semibold text-gray-900 dark:text-white truncate">
                  {itin.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{itin.destination}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1">
                    <FiCalendar className="h-3 w-3" />
                    {formatDate(itin.startDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock className="h-3 w-3" />
                    {formatRelative(itin.updatedAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Saved Bookmarks
        </h2>
        {bookmarks.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<FiBookmark className="h-12 w-12" />}
              title="No bookmarks yet"
              description="Bookmark activities from your itineraries to save them for later."
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bm: any) => (
              <div
                key={bm.id}
                className="card flex items-start gap-3"
              >
                <FiBookmark className="mt-0.5 h-4 w-4 flex-shrink-0 text-wanderly-600" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {bm.activity?.title || bm.place?.name || 'Bookmark'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {bm.place?.address || ''}
                  </p>
                  {bm.activity?.cost > 0 && (
                    <p className="mt-1 text-xs font-medium text-wanderly-600">
                      ${bm.activity.cost}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
