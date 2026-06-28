import { authResolvers } from './auth';
import { itineraryResolvers } from './itinerary';
import { bookmarkResolvers } from './bookmark';
import { collaborationResolvers } from './collaboration';
import { reservationResolvers } from './reservation';
import { placeResolvers } from './place';

export const resolvers: any = {
  Query: {
    ...itineraryResolvers.Query,
    ...bookmarkResolvers.Query,
    ...placeResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...itineraryResolvers.Mutation,
    ...bookmarkResolvers.Mutation,
    ...collaborationResolvers.Mutation,
    ...reservationResolvers.Mutation,
  },
  Subscription: {
    ...collaborationResolvers.Subscription,
  },
};

export default resolvers;
