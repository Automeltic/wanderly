import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  enum Pace {
    RELAXED
    MODERATE
    INTENSE
  }

  enum ItineraryStatus {
    DRAFT
    PUBLISHED
    ARCHIVED
  }

  enum ActivityCategory {
    ATTRACTION
    FOOD
    TRANSPORT
    ACCOMMODATION
    EVENT
  }

  enum CollaboratorRole {
    VIEWER
    EDITOR
    ADMIN
  }

  enum ReservationType {
    HOTEL
    FLIGHT
    CAR
    ACTIVITY
  }

  type User {
    id: ID!
    email: String!
    displayName: String!
    avatarUrl: String
    authProvider: String!
    createdAt: String!
    updatedAt: String!
  }

  type Itinerary {
    id: ID!
    ownerId: ID!
    title: String!
    destination: String!
    startDate: String!
    endDate: String!
    budget: Float!
    pace: Pace!
    interests: [String!]!
    status: ItineraryStatus!
    createdAt: String!
    updatedAt: String!
    owner: User!
    days: [Day!]!
    collaborators: [Collaborator!]!
    reservations: [Reservation!]!
  }

  type Day {
    id: ID!
    itineraryId: ID!
    dayNumber: Int!
    date: String!
    notes: String
    activities: [Activity!]!
  }

  type Activity {
    id: ID!
    dayId: ID!
    placeId: ID
    title: String!
    description: String
    startTime: String!
    endTime: String!
    cost: Float!
    category: ActivityCategory!
    isHiddenGem: Boolean!
    sortOrder: Int!
    createdAt: String!
    place: Place
  }

  type Place {
    id: ID!
    name: String!
    address: String!
    latitude: Float!
    longitude: Float!
    googlePlaceId: String
    category: String
    rating: Float
    imageUrl: String
  }

  type Bookmark {
    id: ID!
    userId: ID!
    placeId: ID
    activityId: ID
    notes: String
    createdAt: String!
    place: Place
    activity: Activity
  }

  type Collaborator {
    itineraryId: ID!
    userId: ID!
    role: CollaboratorRole!
    joinedAt: String!
    user: User!
  }

  type Reservation {
    id: ID!
    itineraryId: ID!
    type: ReservationType!
    provider: String!
    externalId: String
    confirmationCode: String
    startDatetime: String!
    endDatetime: String!
    cost: Float!
    details: JSON
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type ItineraryUpdatePayload {
    itineraryId: ID!
    action: String!
    userId: ID!
    itinerary: Itinerary!
  }

  scalar JSON

  input CreateItineraryInput {
    title: String!
    destination: String!
    startDate: String!
    endDate: String!
    budget: Float
    pace: Pace
    interests: [String!]
  }

  input UpdateItineraryInput {
    title: String
    destination: String
    startDate: String
    endDate: String
    budget: Float
    pace: Pace
    interests: [String!]
    status: ItineraryStatus
  }

  input GenerateInput {
    destination: String!
    startDate: String!
    endDate: String!
    budget: Float
    pace: Pace
    interests: [String!]
  }

  input AddActivityInput {
    dayId: ID!
    placeId: ID
    title: String!
    description: String
    startTime: String!
    endTime: String!
    cost: Float
    category: ActivityCategory!
    isHiddenGem: Boolean
  }

  input UpdateActivityInput {
    title: String
    description: String
    startTime: String
    endTime: String
    cost: Float
    category: ActivityCategory
    isHiddenGem: Boolean
    placeId: ID
  }

  input AddBookmarkInput {
    placeId: ID
    activityId: ID
    notes: String
  }

  input AddReservationInput {
    itineraryId: ID!
    type: ReservationType!
    provider: String!
    externalId: String
    confirmationCode: String
    startDatetime: String!
    endDatetime: String!
    cost: Float
    details: JSON
  }

  type Query {
    me: User
    itinerary(id: ID!): Itinerary
    itineraries(status: ItineraryStatus, limit: Int, offset: Int): [Itinerary!]!
    bookmarks: [Bookmark!]!
    searchPlaces(query: String!, limit: Int): [Place!]!
  }

  type Mutation {
    signup(email: String!, password: String!, displayName: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    createItinerary(input: CreateItineraryInput!): Itinerary!
    updateItinerary(id: ID!, input: UpdateItineraryInput!): Itinerary!
    deleteItinerary(id: ID!): Boolean!
    generateItinerary(input: GenerateInput!): Itinerary!
    addDay(itineraryId: ID!, date: String!): Day!
    addActivity(input: AddActivityInput!): Activity!
    updateActivity(id: ID!, input: UpdateActivityInput!): Activity!
    deleteActivity(id: ID!): Boolean!
    reorderActivities(dayId: ID!, activityIds: [ID!]!): [Activity!]!
    addCollaborator(itineraryId: ID!, email: String!, role: CollaboratorRole!): Collaborator!
    removeCollaborator(itineraryId: ID!, userId: ID!): Boolean!
    addBookmark(input: AddBookmarkInput!): Bookmark!
    removeBookmark(id: ID!): Boolean!
    addReservation(input: AddReservationInput!): Reservation!
    removeReservation(id: ID!): Boolean!
  }

  type Subscription {
    itineraryUpdated(itineraryId: ID!): ItineraryUpdatePayload!
  }
`;

export default typeDefs;
