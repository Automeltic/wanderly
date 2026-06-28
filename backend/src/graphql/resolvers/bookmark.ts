import prisma from '../../config/database';

export interface Context {
  user: { userId: string; email: string } | null;
}

function requireAuth(context: Context) {
  if (!context.user) throw new Error('Authentication required');
  return context.user;
}

export const bookmarkResolvers = {
  Query: {
    async bookmarks(_: unknown, __: unknown, context: Context) {
      const user = requireAuth(context);
      return prisma.bookmark.findMany({
        where: { userId: user.userId },
        include: { place: true, activity: { include: { place: true } } },
        orderBy: { createdAt: 'desc' },
      });
    },
  },

  Mutation: {
    async addBookmark(_: unknown, args: { input: { placeId?: string; activityId?: string; notes?: string } }, context: Context) {
      const user = requireAuth(context);
      const { input } = args;

      if (!input.placeId && !input.activityId) {
        throw new Error('Must provide placeId or activityId');
      }

      return prisma.bookmark.create({
        data: {
          userId: user.userId,
          placeId: input.placeId || null,
          activityId: input.activityId || null,
          notes: input.notes || null,
        },
        include: { place: true, activity: { include: { place: true } } },
      });
    },

    async removeBookmark(_: unknown, args: { id: string }, context: Context) {
      const user = requireAuth(context);
      const bookmark = await prisma.bookmark.findUnique({ where: { id: args.id } });
      if (!bookmark) throw new Error('Bookmark not found');
      if (bookmark.userId !== user.userId) throw new Error('Not authorized');

      await prisma.bookmark.delete({ where: { id: args.id } });
      return true;
    },
  },
};
