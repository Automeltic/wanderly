import prisma from '../../config/database';

export interface Context {
  user: { userId: string; email: string } | null;
}

function requireAuth(context: Context) {
  if (!context.user) throw new Error('Authentication required');
  return context.user;
}

export const reservationResolvers = {
  Mutation: {
    async addReservation(_: unknown, args: { input: { itineraryId: string; type: string; provider: string; externalId?: string; confirmationCode?: string; startDatetime: string; endDatetime: string; cost?: number; details?: Record<string, unknown> } }, context: Context) {
      const user = requireAuth(context);
      const itinerary = await prisma.itinerary.findUnique({ where: { id: args.input.itineraryId } });
      if (!itinerary) throw new Error('Itinerary not found');

      const isOwner = itinerary.ownerId === user.userId;
      const isCollaborator = await prisma.collaborator.findUnique({
        where: { itineraryId_userId: { itineraryId: args.input.itineraryId, userId: user.userId } },
      });
      if (!isOwner && !isCollaborator) throw new Error('Not authorized');

      return prisma.reservation.create({
        data: {
          itineraryId: args.input.itineraryId,
          type: args.input.type as 'HOTEL' | 'FLIGHT' | 'CAR' | 'ACTIVITY',
          provider: args.input.provider,
          externalId: args.input.externalId || null,
          confirmationCode: args.input.confirmationCode || null,
          startDatetime: new Date(args.input.startDatetime),
          endDatetime: new Date(args.input.endDatetime),
          cost: args.input.cost || 0,
          details: (args.input.details || {}) as any,
        },
      });
    },

    async removeReservation(_: unknown, args: { id: string }, context: Context) {
      const user = requireAuth(context);
      const reservation = await prisma.reservation.findUnique({
        where: { id: args.id },
        include: { itinerary: true },
      });
      if (!reservation) throw new Error('Reservation not found');

      const isOwner = reservation.itinerary.ownerId === user.userId;
      const isCollaborator = await prisma.collaborator.findUnique({
        where: { itineraryId_userId: { itineraryId: reservation.itineraryId, userId: user.userId } },
      });
      if (!isOwner && !isCollaborator) throw new Error('Not authorized');

      await prisma.reservation.delete({ where: { id: args.id } });
      return true;
    },
  },
};
