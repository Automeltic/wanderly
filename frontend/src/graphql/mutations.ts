import { gql } from '@apollo/client';

export const SIGNUP_MUTATION = gql`
  mutation Signup($email: String!, $password: String!, $displayName: String!) {
    signup(email: $email, password: $password, displayName: $displayName) {
      token
      user {
        id
        email
        displayName
        avatarUrl
        authProvider
        createdAt
        updatedAt
      }
    }
  }
`;

export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        displayName
        avatarUrl
        authProvider
        createdAt
        updatedAt
      }
    }
  }
`;

export const CREATE_ITINERARY = gql`
  mutation CreateItinerary($input: CreateItineraryInput!) {
    createItinerary(input: $input) {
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
    }
  }
`;

export const UPDATE_ITINERARY = gql`
  mutation UpdateItinerary($id: ID!, $input: UpdateItineraryInput!) {
    updateItinerary(id: $id, input: $input) {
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
    }
  }
`;

export const DELETE_ITINERARY = gql`
  mutation DeleteItinerary($id: ID!) {
    deleteItinerary(id: $id)
  }
`;

export const GENERATE_ITINERARY = gql`
  mutation GenerateItinerary($input: GenerateInput!) {
    generateItinerary(input: $input) {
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
    }
  }
`;

export const ADD_DAY = gql`
  mutation AddDay($itineraryId: ID!, $date: String!) {
    addDay(itineraryId: $itineraryId, date: $date) {
      id
      itineraryId
      dayNumber
      date
      notes
    }
  }
`;

export const ADD_ACTIVITY = gql`
  mutation AddActivity($input: AddActivityInput!) {
    addActivity(input: $input) {
      id
      dayId
      placeId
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
      }
    }
  }
`;

export const UPDATE_ACTIVITY = gql`
  mutation UpdateActivity($id: ID!, $input: UpdateActivityInput!) {
    updateActivity(id: $id, input: $input) {
      id
      title
      description
      startTime
      endTime
      cost
      category
      isHiddenGem
      placeId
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
`;

export const DELETE_ACTIVITY = gql`
  mutation DeleteActivity($id: ID!) {
    deleteActivity(id: $id)
  }
`;

export const REORDER_ACTIVITIES = gql`
  mutation ReorderActivities($dayId: ID!, $activityIds: [ID!]!) {
    reorderActivities(dayId: $dayId, activityIds: $activityIds) {
      id
      title
      sortOrder
      place {
        id
        name
      }
    }
  }
`;

export const ADD_COLLABORATOR = gql`
  mutation AddCollaborator($itineraryId: ID!, $email: String!, $role: CollaboratorRole!) {
    addCollaborator(itineraryId: $itineraryId, email: $email, role: $role) {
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
  }
`;

export const REMOVE_COLLABORATOR = gql`
  mutation RemoveCollaborator($itineraryId: ID!, $userId: ID!) {
    removeCollaborator(itineraryId: $itineraryId, userId: $userId)
  }
`;

export const ADD_BOOKMARK = gql`
  mutation AddBookmark($input: AddBookmarkInput!) {
    addBookmark(input: $input) {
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
      }
    }
  }
`;

export const REMOVE_BOOKMARK = gql`
  mutation RemoveBookmark($id: ID!) {
    removeBookmark(id: $id)
  }
`;

export const ADD_RESERVATION = gql`
  mutation AddReservation($input: AddReservationInput!) {
    addReservation(input: $input) {
      id
      itineraryId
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
`;

export const REMOVE_RESERVATION = gql`
  mutation RemoveReservation($id: ID!) {
    removeReservation(id: $id)
  }
`;
