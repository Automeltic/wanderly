import { gql } from '@apollo/client';

export const ITINERARY_UPDATED = gql`
  subscription ItineraryUpdated($itineraryId: ID!) {
    itineraryUpdated(itineraryId: $itineraryId) {
      itineraryId
      action
      userId
      itinerary {
        id
        title
        destination
        startDate
        endDate
        budget
        pace
        interests
        status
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
            place {
              id
              name
              address
              latitude
              longitude
              category
              rating
            }
          }
        }
        collaborators {
          itineraryId
          userId
          role
          user {
            id
            displayName
            avatarUrl
          }
        }
      }
    }
  }
`;
