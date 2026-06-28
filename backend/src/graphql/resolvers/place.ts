import prisma from '../../config/database';

export const placeResolvers = {
  Query: {
    async searchPlaces(_: unknown, args: { query: string; limit?: number }) {
      if (!args.query || args.query.trim().length === 0) {
        return [];
      }

      return prisma.place.findMany({
        where: {
          OR: [
            { name: { contains: args.query, mode: 'insensitive' } },
            { address: { contains: args.query, mode: 'insensitive' } },
            { category: { contains: args.query, mode: 'insensitive' } },
          ],
        },
        take: args.limit || 20,
      });
    },
  },
};
