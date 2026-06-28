import { useQuery, useMutation } from '@apollo/client';
import { ITINERARY, ITINERARIES } from '@/graphql/queries';
import {
  CREATE_ITINERARY,
  UPDATE_ITINERARY,
  DELETE_ITINERARY,
  GENERATE_ITINERARY,
  ADD_DAY,
  ADD_ACTIVITY,
  UPDATE_ACTIVITY,
  DELETE_ACTIVITY,
  REORDER_ACTIVITIES,
} from '@/graphql/mutations';
import { useCallback } from 'react';

export function useItinerary(id?: string) {
  const {
    data: itineraryData,
    loading: itineraryLoading,
    error: itineraryError,
    subscribeToMore,
  } = useQuery(ITINERARY, {
    variables: { id },
    skip: !id,
  });

  const { data: itinerariesData, loading: itinerariesLoading } = useQuery(ITINERARIES);

  const [createItineraryMut] = useMutation(CREATE_ITINERARY, {
    refetchQueries: [{ query: ITINERARIES }],
  });

  const [updateItineraryMut] = useMutation(UPDATE_ITINERARY);

  const [deleteItineraryMut] = useMutation(DELETE_ITINERARY, {
    refetchQueries: [{ query: ITINERARIES }],
  });

  const [generateItineraryMut] = useMutation(GENERATE_ITINERARY, {
    refetchQueries: [{ query: ITINERARIES }],
  });

  const [addDayMut] = useMutation(ADD_DAY);

  const [addActivityMut] = useMutation(ADD_ACTIVITY);

  const [updateActivityMut] = useMutation(UPDATE_ACTIVITY);

  const [deleteActivityMut] = useMutation(DELETE_ACTIVITY);

  const [reorderActivitiesMut] = useMutation(REORDER_ACTIVITIES);

  const createItinerary = useCallback(
    async (input: Record<string, unknown>) => {
      const { data } = await createItineraryMut({ variables: { input } });
      return data.createItinerary;
    },
    [createItineraryMut]
  );

  const updateItinerary = useCallback(
    async (input: Record<string, unknown>) => {
      const { data } = await updateItineraryMut({ variables: { id, input } });
      return data.updateItinerary;
    },
    [id, updateItineraryMut]
  );

  const deleteItinerary = useCallback(async () => {
    const { data } = await deleteItineraryMut({ variables: { id } });
    return data.deleteItinerary;
  }, [id, deleteItineraryMut]);

  const generateItinerary = useCallback(
    async (input: Record<string, unknown>) => {
      const { data } = await generateItineraryMut({ variables: { input } });
      return data.generateItinerary;
    },
    [generateItineraryMut]
  );

  const addDay = useCallback(
    async (date: string) => {
      const { data } = await addDayMut({
        variables: { itineraryId: id, date },
      });
      return data.addDay;
    },
    [id, addDayMut]
  );

  const addActivity = useCallback(
    async (input: Record<string, unknown>) => {
      const { data } = await addActivityMut({
        variables: { input },
      });
      return data.addActivity;
    },
    [addActivityMut]
  );

  const updateActivity = useCallback(
    async (activityId: string, input: Record<string, unknown>) => {
      const { data } = await updateActivityMut({
        variables: { id: activityId, input },
      });
      return data.updateActivity;
    },
    [updateActivityMut]
  );

  const deleteActivity = useCallback(
    async (activityId: string) => {
      const { data } = await deleteActivityMut({
        variables: { id: activityId },
      });
      return data.deleteActivity;
    },
    [deleteActivityMut]
  );

  const reorderActivities = useCallback(
    async (dayId: string, activityIds: string[]) => {
      const { data } = await reorderActivitiesMut({
        variables: { dayId, activityIds },
      });
      return data.reorderActivities;
    },
    [reorderActivitiesMut]
  );

  return {
    itinerary: itineraryData?.itinerary,
    itineraries: itinerariesData?.itineraries,
    loading: itineraryLoading || itinerariesLoading,
    error: itineraryError,
    subscribeToMore,
    createItinerary,
    updateItinerary,
    deleteItinerary,
    generateItinerary,
    addDay,
    addActivity,
    updateActivity,
    deleteActivity,
    reorderActivities,
  };
}
