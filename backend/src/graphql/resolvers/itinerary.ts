import prisma from '../../config/database';
import { generateItineraryWithAI } from '../../services/ai-orchestrator';
import { pubsub, ITINERARY_UPDATED } from '../../services/pubsub';
import { calculateDaysBetween } from '../../utils/helpers';

export interface Context {
  user: { userId: string; email: string } | null;
}

function requireAuth(context: Context) {
  if (!context.user) throw new Error('Authentication required');
  return context.user;
}

export const itineraryResolvers = {
  Query: {
    async me(_: unknown, __: unknown, context: Context) {
      const user = requireAuth(context);
      return prisma.user.findUnique({ where: { id: user.userId } });
    },

    async itinerary(_: unknown, args: { id: string }, context: Context) {
      requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({
        where: { id: args.id },
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });
      if (!itinerary) throw new Error('Itinerary not found');
      return itinerary;
    },

    async itineraries(_: unknown, args: { status?: string; limit?: number; offset?: number }, context: Context) {
      const user = requireAuth(context);
      const where: Record<string, unknown> = {
        OR: [
          { ownerId: user.userId },
          { collaborators: { some: { userId: user.userId } } },
        ],
      };
      if (args.status) where.status = args.status;

      return prisma.itinerary.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        take: args.limit || 20,
        skip: args.offset || 0,
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });
    },
  },

  Mutation: {
    async createItinerary(_: unknown, args: { input: { title: string; destination: string; startDate: string; endDate: string; budget?: number; pace?: string; interests?: string[] } }, context: Context) {
      const user = requireAuth(context);
      const { input } = args;

      const itinerary = await prisma.itinerary.create({
        data: {
          ownerId: user.userId,
          title: input.title,
          destination: input.destination,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          budget: input.budget || 0,
          pace: (input.pace as 'RELAXED' | 'MODERATE' | 'INTENSE') || 'MODERATE',
          interests: input.interests || [],
        },
        include: {
          owner: true,
          days: { include: { activities: { include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      const numDays = calculateDaysBetween(new Date(input.startDate), new Date(input.endDate));
      const daysData = Array.from({ length: numDays }, (_, i) => ({
        itineraryId: itinerary.id,
        dayNumber: i + 1,
        date: new Date(new Date(input.startDate).getTime() + i * 86400000),
      }));
      await prisma.day.createMany({ data: daysData });

      const fullItinerary = await prisma.itinerary.findUnique({
        where: { id: itinerary.id },
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: itinerary.id, action: 'CREATED', userId: user.userId, itinerary: fullItinerary },
      });

      return fullItinerary;
    },

    async updateItinerary(_: unknown, args: { id: string; input: Record<string, unknown> }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.id } });
      if (!itinerary) throw new Error('Itinerary not found');
      if (itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const data: Record<string, unknown> = {};
      if (args.input.title) data.title = args.input.title;
      if (args.input.destination) data.destination = args.input.destination;
      if (args.input.startDate) data.startDate = new Date(args.input.startDate as string);
      if (args.input.endDate) data.endDate = new Date(args.input.endDate as string);
      if (args.input.budget !== undefined) data.budget = args.input.budget;
      if (args.input.pace) data.pace = args.input.pace;
      if (args.input.interests) data.interests = args.input.interests;
      if (args.input.status) data.status = args.input.status;

      const updated = await prisma.itinerary.update({
        where: { id: args.id },
        data,
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: updated.id, action: 'UPDATED', userId: user.userId, itinerary: updated },
      });

      return updated;
    },

    async deleteItinerary(_: unknown, args: { id: string }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.id } });
      if (!itinerary) throw new Error('Itinerary not found');
      if (itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      await prisma.itinerary.delete({ where: { id: args.id } });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: args.id, action: 'DELETED', userId: user.userId, itinerary: null },
      });

      return true;
    },

    async generateItinerary(_: unknown, args: { input: { destination: string; startDate: string; endDate: string; budget?: number; pace?: string; interests?: string[] } }, context: Context) {
      const user = requireAuth(context);
      const { input } = args;

      const generated = await generateItineraryWithAI({
        destination: input.destination,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        budget: input.budget || 0,
        pace: (input.pace as 'RELAXED' | 'MODERATE' | 'INTENSE') || 'MODERATE',
        interests: input.interests || [],
      });

      const itinerary = await prisma.itinerary.create({
        data: {
          ownerId: user.userId,
          title: `${input.destination} Trip`,
          destination: input.destination,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          budget: input.budget || 0,
          pace: (input.pace as 'RELAXED' | 'MODERATE' | 'INTENSE') || 'MODERATE',
          interests: input.interests || [],
          status: 'DRAFT',
        },
        include: {
          owner: true,
          days: { include: { activities: { include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      for (const dayData of generated.days) {
        const day = await prisma.day.create({
          data: {
            itineraryId: itinerary.id,
            dayNumber: dayData.dayNumber,
            date: new Date(dayData.date),
            notes: dayData.notes || null,
          },
        });

        for (const activityData of dayData.activities) {
          let placeId: string | undefined;

          if (activityData.place) {
            const place = await prisma.place.upsert({
              where: { googlePlaceId: activityData.place.googlePlaceId || '' },
              update: { name: activityData.place.name, address: activityData.place.address, latitude: activityData.place.latitude, longitude: activityData.place.longitude, category: activityData.place.category, rating: activityData.place.rating, imageUrl: activityData.place.imageUrl },
              create: { name: activityData.place.name, address: activityData.place.address, latitude: activityData.place.latitude, longitude: activityData.place.longitude, googlePlaceId: activityData.place.googlePlaceId || undefined, category: activityData.place.category, rating: activityData.place.rating, imageUrl: activityData.place.imageUrl },
            });
            placeId = place.id;
          }

          await prisma.activity.create({
            data: {
              dayId: day.id,
              placeId: placeId || null,
              title: activityData.title,
              description: activityData.description || null,
              startTime: new Date(activityData.startTime),
              endTime: new Date(activityData.endTime),
              cost: activityData.cost || 0,
              category: activityData.category as 'ATTRACTION' | 'FOOD' | 'TRANSPORT' | 'ACCOMMODATION' | 'EVENT',
              isHiddenGem: activityData.isHiddenGem || false,
              sortOrder: activityData.sortOrder || 0,
            },
          });
        }
      }

      const fullItinerary = await prisma.itinerary.findUnique({
        where: { id: itinerary.id },
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: itinerary.id, action: 'GENERATED', userId: user.userId, itinerary: fullItinerary },
      });

      return fullItinerary;
    },

    async addDay(_: unknown, args: { itineraryId: string; date: string }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.itineraryId } });
      if (!itinerary) throw new Error('Itinerary not found');
      if (itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const maxDay = await prisma.day.findFirst({
        where: { itineraryId: args.itineraryId },
        orderBy: { dayNumber: 'desc' },
      });

      const day = await prisma.day.create({
        data: {
          itineraryId: args.itineraryId,
          dayNumber: (maxDay?.dayNumber || 0) + 1,
          date: new Date(args.date),
        },
      });

      return day;
    },

    async addActivity(_: unknown, args: { input: { dayId: string; placeId?: string; title: string; description?: string; startTime: string; endTime: string; cost?: number; category: string; isHiddenGem?: boolean } }, context: Context) {
      const user = requireAuth(context);
      const day = await prisma.day.findUnique({ where: { id: args.input.dayId }, include: { itinerary: true } });
      if (!day) throw new Error('Day not found');
      if (day.itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const maxOrder = await prisma.activity.findFirst({
        where: { dayId: args.input.dayId },
        orderBy: { sortOrder: 'desc' },
      });

      const activity = await prisma.activity.create({
        data: {
          dayId: args.input.dayId,
          placeId: args.input.placeId || null,
          title: args.input.title,
          description: args.input.description || null,
          startTime: new Date(args.input.startTime),
          endTime: new Date(args.input.endTime),
          cost: args.input.cost || 0,
          category: args.input.category as 'ATTRACTION' | 'FOOD' | 'TRANSPORT' | 'ACCOMMODATION' | 'EVENT',
          isHiddenGem: args.input.isHiddenGem || false,
          sortOrder: (maxOrder?.sortOrder || 0) + 1,
        },
        include: { place: true },
      });

      return activity;
    },

    async updateActivity(_: unknown, args: { id: string; input: Record<string, unknown> }, context: Context) {
      const user = requireAuth(context);
      const activity = await prisma.activity.findUnique({ where: { id: args.id }, include: { day: { include: { itinerary: true } } } });
      if (!activity) throw new Error('Activity not found');
      if (activity.day.itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const data: Record<string, unknown> = {};
      if (args.input.title) data.title = args.input.title;
      if (args.input.description !== undefined) data.description = args.input.description;
      if (args.input.startTime) data.startTime = new Date(args.input.startTime as string);
      if (args.input.endTime) data.endTime = new Date(args.input.endTime as string);
      if (args.input.cost !== undefined) data.cost = args.input.cost;
      if (args.input.category) data.category = args.input.category;
      if (args.input.isHiddenGem !== undefined) data.isHiddenGem = args.input.isHiddenGem;
      if (args.input.placeId !== undefined) data.placeId = args.input.placeId;

      return prisma.activity.update({
        where: { id: args.id },
        data,
        include: { place: true },
      });
    },

    async deleteActivity(_: unknown, args: { id: string }, context: Context) {
      const user = requireAuth(context);
      const activity = await prisma.activity.findUnique({ where: { id: args.id }, include: { day: { include: { itinerary: true } } } });
      if (!activity) throw new Error('Activity not found');
      if (activity.day.itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      await prisma.activity.delete({ where: { id: args.id } });
      return true;
    },

    async reorderActivities(_: unknown, args: { dayId: string; activityIds: string[] }, context: Context) {
      const user = requireAuth(context);
      const day = await prisma.day.findUnique({ where: { id: args.dayId }, include: { itinerary: true } });
      if (!day) throw new Error('Day not found');
      if (day.itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const updates = args.activityIds.map((id, index) =>
        prisma.activity.update({
          where: { id },
          data: { sortOrder: index },
        })
      );
      await prisma.$transaction(updates);

      return prisma.activity.findMany({
        where: { dayId: args.dayId },
        orderBy: { sortOrder: 'asc' },
        include: { place: true },
      });
    },
  },
};
