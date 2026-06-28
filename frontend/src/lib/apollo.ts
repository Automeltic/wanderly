import { ApolloClient, InMemoryCache, createHttpLink, split, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';

const httpLink = createHttpLink({
  uri: `${process.env.NEXT_PUBLIC_API_URL}/graphql`,
});

const authLink = setContext((_, { headers }) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('wanderly_token') : null;
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

let wsLink: GraphQLWsLink | null = null;

if (typeof window !== 'undefined') {
  wsLink = new GraphQLWsLink(
    createClient({
      url: `${process.env.NEXT_PUBLIC_WS_URL}/graphql`,
      connectionParams: () => {
        const token = localStorage.getItem('wanderly_token');
        return {
          authorization: token ? `Bearer ${token}` : '',
        };
      },
    })
  );
}

const splitLink = typeof window !== 'undefined' && wsLink
  ? split(
      ({ query }) => {
        const definition = getMainDefinition(query);
        return (
          definition.kind === 'OperationDefinition' &&
          definition.operation === 'subscription'
        );
      },
      wsLink,
      from([authLink, httpLink])
    )
  : from([authLink, httpLink]);

const cache = new InMemoryCache({
  typePolicies: {
    User: {
      fields: {
        itineraries: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
        bookmarks: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
      },
    },
    Itinerary: {
      fields: {
        days: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
        collaborators: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
      },
    },
    Day: {
      fields: {
        activities: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
      },
    },
    Query: {
      fields: {
        myItineraries: {
          merge(existing = [], incoming: any[]) {
            return incoming;
          },
        },
      },
    },
  },
});

const client = new ApolloClient({
  link: splitLink,
  cache,
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});

export default client;
