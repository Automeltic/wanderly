import prisma from '../../config/database';
import { pubsub, ITINERARY_UPDATED } from '../../services/pubsub';

export interface Context {
  user: { userId: string; email: string } | null;
}

function requireAuth(context: Context) {
  if (!context.user) throw new Error('Authentication required');
  return context.user;
}

export const collaborationResolvers = {
  Mutation: {
    async addCollaborator(_: unknown, args: { itineraryId: string; email: string; role: string }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.itineraryId } });
      if (!itinerary) throw new Error('Itinerary not found');
      if (itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const collaboratorUser = await prisma.user.findUnique({ where: { email: args.email } });
      if (!collaboratorUser) throw new Error('User not found with that email');
      if (collaboratorUser.id === user.userId) throw new Error('Cannot add yourself as collaborator');

      const existing = await prisma.collaborator.findUnique({
        where: { itineraryId_userId: { itineraryId: args.itineraryId, userId: collaboratorUser.id } },
      });
      if (existing) throw new Error('User is already a collaborator');

      const collaborator = await prisma.collaborator.create({
        data: {
          itineraryId: args.itineraryId,
          userId: collaboratorUser.id,
          role: args.role as 'VIEWER' | 'EDITOR' | 'ADMIN',
        },
        include: { user: true },
      });

      const fullItinerary = await prisma.itinerary.findUnique({
        where: { id: args.itineraryId },
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: args.itineraryId, action: 'COLLABORATOR_ADDED', userId: user.userId, itinerary: fullItinerary },
      });

      return collaborator;
    },

    async removeCollaborator(_: unknown, args: { itineraryId: string; userId: string }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.itineraryId } });
      if (!itinerary) throw new Error('Itinerary not found');
      if (itinerary.ownerId !== user.userId) throw new Error('Not authorized');

      const collaborator = await prisma.collaborator.findUnique({
        where: { itineraryId_userId: { itineraryId: args.itineraryId, userId: args.userId } },
      });
      if (!collaborator) throw new Error('Collaborator not found');

      await prisma.collaborator.delete({
        where: { itineraryId_userId: { itineraryId: args.itineraryId, userId: args.userId } },
      });

      const fullItinerary = await prisma.itinerary.findUnique({
        where: { id: args.itineraryId },
        include: {
          owner: true,
          days: { orderBy: { dayNumber: 'asc' }, include: { activities: { orderBy: { sortOrder: 'asc' }, include: { place: true } } } },
          collaborators: { include: { user: true } },
          reservations: true,
        },
      });

      pubsub.publish(ITINERARY_UPDATED, {
        itineraryUpdated: { itineraryId: args.itineraryId, action: 'COLLABORATOR_REMOVED', userId: user.userId, itinerary: fullItinerary },
      });

      return true;
    },
  },

  Subscription: {
    itineraryUpdated: {
      subscribe: (_: unknown, args: { itineraryId: string }) => {
        return pubsub.asyncIterator(ITINERARY_UPDATED);
      },
    },
  },
};
