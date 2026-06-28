import React from 'react';
import { useRouter } from 'next/router';
import { ItineraryView } from '@/components/itinerary/ItineraryView';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';

export default function ItineraryPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/api/auth/signin');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return null;
  if (!isAuthenticated) return null;

  return <ItineraryView />;
}
