import { gql } from '@apollo/client';

export const ME = gql`
  query Me {
    me {
      id
      email
      displayName
      avatarUrl
      authProvider
      createdAt
      updatedAt
    }
  }
`;

export const ITINERARY = gql`
  query Itinerary($id: ID!) {
    itinerary(id: $id) {
      id
      title
      destination
      startDate
      endDate
      budget
      pace
      interests
      status
      createdAt
      updatedAt
      owner {
        id
        email
        displayName
        avatarUrl
      }
      days {
        id
        dayNumber
        date
        notes
        activities {
          id
          title
          description
          startTime
          endTime
          cost
          category
          isHiddenGem
          sortOrder
          createdAt
          place {
            id
            name
            address
            latitude
            longitude
            category
            rating
            imageUrl
          }
        }
      }
      collaborators {
        itineraryId
        userId
        role
        joinedAt
        user {
          id
          email
          displayName
          avatarUrl
        }
      }
      reservations {
        id
        type
        provider
        externalId
        confirmationCode
        startDatetime
        endDatetime
        cost
        details
      }
    }
  }
`;

export const ITINERARIES = gql`
  query Itineraries($status: ItineraryStatus, $limit: Int, $offset: Int) {
    itineraries(status: $status, limit: $limit, offset: $offset) {
      id
      title
      destination
      startDate
      endDate
      budget
      pace
      interests
      status
      createdAt
      updatedAt
      owner {
        id
        displayName
        avatarUrl
      }
      days {
        id
        dayNumber
        date
        activities {
          id
          title
          sortOrder
        }
      }
    }
  }
`;

export const BOOKMARKS = gql`
  query Bookmarks {
    bookmarks {
      id
      userId
      placeId
      activityId
      notes
      createdAt
      place {
        id
        name
        address
        latitude
        longitude
        category
        rating
        imageUrl
      }
      activity {
        id
        title
        description
        startTime
        endTime
        cost
        category
        isHiddenGem
        sortOrder
        place {
          id
          name
          address
          latitude
          longitude
        }
      }
    }
  }
`;

export const SEARCH_PLACES = gql`
  query SearchPlaces($query: String!, $limit: Int) {
    searchPlaces(query: $query, limit: $limit) {
      id
      name
      address
      latitude
      longitude
      googlePlaceId
      category
      rating
      imageUrl
    }
  }
`;
