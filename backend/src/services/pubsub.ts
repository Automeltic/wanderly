import { PubSub } from 'graphql-subscriptions';

export const pubsub = new PubSub();

export const ITINERARY_UPDATED = 'ITINERARY_UPDATED';

export default pubsub;
