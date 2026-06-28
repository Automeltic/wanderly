import prisma from './config/database';
import { hashPassword } from './utils/helpers';

async function seed() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.reservation.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.collaborator.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.day.deleteMany();
  await prisma.itinerary.deleteMany();
  await prisma.place.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const passwordHash = await hashPassword('password123');

  const alice = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      passwordHash,
      displayName: 'Alice Johnson',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      passwordHash,
      displayName: 'Bob Smith',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
    },
  });

  const charlie = await prisma.user.create({
    data: {
      email: 'charlie@example.com',
      passwordHash,
      displayName: 'Charlie Brown',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
    },
  });

  console.log(`Created users: ${alice.email}, ${bob.email}, ${charlie.email}`);

  // Create places
  const places = await Promise.all([
    prisma.place.create({
      data: {
        name: 'Eiffel Tower',
        address: 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France',
        latitude: 48.8584,
        longitude: 2.2945,
        googlePlaceId: 'ChIJLU7jZClu5kcR4PcOOi6mIMM',
        category: 'ATTRACTION',
        rating: 4.6,
        imageUrl: 'https://images.unsplash.com/photo-1543349689-9a4d426bee8e',
      },
    }),
    prisma.place.create({
      data: {
        name: 'Louvre Museum',
        address: 'Rue de Rivoli, 75001 Paris, France',
        latitude: 48.8606,
        longitude: 2.3376,
        googlePlaceId: 'ChIJi8mn6v9x5kcRqXPxP1ueiXo',
        category: 'ATTRACTION',
        rating: 4.7,
        imageUrl: 'https://images.unsplash.com/photo-1569913486515-b74bf7751574',
      },
    }),
    prisma.place.create({
      data: {
        name: 'Le Petit Bistro',
        address: '12 Rue de la Harpe, 75005 Paris, France',
        latitude: 48.8511,
        longitude: 2.3456,
        googlePlaceId: 'ChIJF9eX7v9x5kcRqXPxP1ueiXo',
        category: 'FOOD',
        rating: 4.3,
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5',
      },
    }),
    prisma.place.create({
      data: {
        name: 'Central Park',
        address: 'New York, NY 10024, USA',
        latitude: 40.7829,
        longitude: -73.9654,
        googlePlaceId: 'ChIJ4zGZbG5ZwokR3q8q6P8f6kA',
        category: 'ATTRACTION',
        rating: 4.8,
        imageUrl: 'https://images.unsplash.com/photo-1569913486515-b74bf7751574',
      },
    }),
    prisma.place.create({
      data: {
        name: 'Times Square',
        address: 'Manhattan, NY 10036, USA',
        latitude: 40.7580,
        longitude: -73.9855,
        googlePlaceId: 'ChIJmP5RWG5ZwokR3q8q6P8f6kA',
        category: 'ATTRACTION',
        rating: 4.4,
        imageUrl: 'https://images.unsplash.com/photo-1534430480872-3498386e7856',
      },
    }),
  ]);

  console.log(`Created ${places.length} places`);

  // Create itineraries
  const parisTrip = await prisma.itinerary.create({
    data: {
      ownerId: alice.id,
      title: 'Paris Adventure',
      destination: 'Paris, France',
      startDate: new Date('2025-06-15'),
      endDate: new Date('2025-06-20'),
      budget: 2500,
      pace: 'MODERATE',
      interests: ['art', 'food', 'history'],
      status: 'PUBLISHED',
    },
  });

  const nycTrip = await prisma.itinerary.create({
    data: {
      ownerId: bob.id,
      title: 'NYC Weekend',
      destination: 'New York City, USA',
      startDate: new Date('2025-07-10'),
      endDate: new Date('2025-07-13'),
      budget: 1800,
      pace: 'INTENSE',
      interests: ['shopping', 'museums', 'food'],
      status: 'DRAFT',
    },
  });

  const tokyoTrip = await prisma.itinerary.create({
    data: {
      ownerId: charlie.id,
      title: 'Tokyo Explorer',
      destination: 'Tokyo, Japan',
      startDate: new Date('2025-09-01'),
      endDate: new Date('2025-09-10'),
      budget: 4000,
      pace: 'RELAXED',
      interests: ['culture', 'technology', 'food'],
      status: 'PUBLISHED',
    },
  });

  console.log(`Created itineraries: ${parisTrip.title}, ${nycTrip.title}, ${tokyoTrip.title}`);

  // Create days and activities for Paris trip
  const parisDay1 = await prisma.day.create({
    data: { itineraryId: parisTrip.id, dayNumber: 1, date: new Date('2025-06-15'), notes: 'Arrival day - explore the neighborhood' },
  });
  const parisDay2 = await prisma.day.create({
    data: { itineraryId: parisTrip.id, dayNumber: 2, date: new Date('2025-06-16'), notes: 'Main sightseeing day' },
  });
  const parisDay3 = await prisma.day.create({
    data: { itineraryId: parisTrip.id, dayNumber: 3, date: new Date('2025-06-17'), notes: 'Museum day' },
  });

  await prisma.activity.createMany({
    data: [
      { dayId: parisDay1.id, placeId: places[0].id, title: 'Eiffel Tower Visit', description: 'Evening visit to see the lights', startTime: new Date('2025-06-15T18:00:00Z'), endTime: new Date('2025-06-15T21:00:00Z'), cost: 50, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: parisDay1.id, placeId: places[2].id, title: 'Dinner at Le Petit Bistro', description: 'Classic French cuisine', startTime: new Date('2025-06-15T21:30:00Z'), endTime: new Date('2025-06-15T23:00:00Z'), cost: 80, category: 'FOOD', sortOrder: 1 },
      { dayId: parisDay2.id, placeId: places[1].id, title: 'Louvre Museum Tour', description: 'Guided tour of the museum', startTime: new Date('2025-06-16T09:00:00Z'), endTime: new Date('2025-06-16T13:00:00Z'), cost: 30, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: parisDay2.id, title: 'Seine River Cruise', description: 'Scenic boat ride along the Seine', startTime: new Date('2025-06-16T14:00:00Z'), endTime: new Date('2025-06-16T16:00:00Z'), cost: 25, category: 'ATTRACTION', sortOrder: 1 },
      { dayId: parisDay3.id, placeId: places[1].id, title: 'Musée d\'Orsay', description: 'Impressionist art collection', startTime: new Date('2025-06-17T10:00:00Z'), endTime: new Date('2025-06-17T14:00:00Z'), cost: 20, category: 'ATTRACTION', sortOrder: 0 },
    ],
  });

  // Create days and activities for NYC trip
  const nycDay1 = await prisma.day.create({
    data: { itineraryId: nycTrip.id, dayNumber: 1, date: new Date('2025-07-10'), notes: 'Arrival and Times Square' },
  });
  const nycDay2 = await prisma.day.create({
    data: { itineraryId: nycTrip.id, dayNumber: 2, date: new Date('2025-07-11'), notes: 'Central Park and museums' },
  });

  await prisma.activity.createMany({
    data: [
      { dayId: nycDay1.id, placeId: places[4].id, title: 'Times Square Exploration', description: 'See the bright lights', startTime: new Date('2025-07-10T19:00:00Z'), endTime: new Date('2025-07-10T22:00:00Z'), cost: 0, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: nycDay2.id, placeId: places[3].id, title: 'Central Park Walk', description: 'Morning stroll through the park', startTime: new Date('2025-07-11T08:00:00Z'), endTime: new Date('2025-07-11T10:00:00Z'), cost: 0, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: nycDay2.id, title: 'Metropolitan Museum of Art', description: 'World-class art museum', startTime: new Date('2025-07-11T11:00:00Z'), endTime: new Date('2025-07-11T15:00:00Z'), cost: 25, category: 'ATTRACTION', sortOrder: 1 },
    ],
  });

  // Create days for Tokyo trip
  const tokyoDay1 = await prisma.day.create({
    data: { itineraryId: tokyoTrip.id, dayNumber: 1, date: new Date('2025-09-01'), notes: 'Arrival and Shibuya' },
  });
  const tokyoDay2 = await prisma.day.create({
    data: { itineraryId: tokyoTrip.id, dayNumber: 2, date: new Date('2025-09-02'), notes: 'Cultural day' },
  });

  await prisma.activity.createMany({
    data: [
      { dayId: tokyoDay1.id, title: 'Shibuya Crossing', description: 'Experience the famous scramble crossing', startTime: new Date('2025-09-01T15:00:00Z'), endTime: new Date('2025-09-01T16:00:00Z'), cost: 0, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: tokyoDay1.id, title: 'Sushi Dinner', description: 'Fresh sushi at Tsukiji outer market', startTime: new Date('2025-09-01T19:00:00Z'), endTime: new Date('2025-09-01T21:00:00Z'), cost: 60, category: 'FOOD', sortOrder: 1 },
      { dayId: tokyoDay2.id, title: 'Senso-ji Temple', description: 'Visit Tokyo\'s oldest temple', startTime: new Date('2025-09-02T09:00:00Z'), endTime: new Date('2025-09-02T11:00:00Z'), cost: 0, category: 'ATTRACTION', sortOrder: 0 },
      { dayId: tokyoDay2.id, title: 'Akihabara Electronics', description: 'Explore electronics district', startTime: new Date('2025-09-02T13:00:00Z'), endTime: new Date('2025-09-02T16:00:00Z'), cost: 0, category: 'ATTRACTION', sortOrder: 1 },
    ],
  });

  // Add collaborators
  await prisma.collaborator.create({
    data: { itineraryId: parisTrip.id, userId: bob.id, role: 'EDITOR' },
  });
  await prisma.collaborator.create({
    data: { itineraryId: nycTrip.id, userId: alice.id, role: 'VIEWER' },
  });

  // Add bookmarks
  await prisma.bookmark.create({
    data: { userId: alice.id, placeId: places[3].id, notes: 'Want to visit Central Park!' },
  });
  await prisma.bookmark.create({
    data: { userId: bob.id, placeId: places[0].id, notes: 'Must see the Eiffel Tower' },
  });

  // Add reservations
  await prisma.reservation.create({
    data: {
      itineraryId: parisTrip.id,
      type: 'HOTEL',
      provider: 'Marriott',
      externalId: 'MAR-12345',
      confirmationCode: 'CONF-ABC123',
      startDatetime: new Date('2025-06-15T14:00:00Z'),
      endDatetime: new Date('2025-06-20T11:00:00Z'),
      cost: 1200,
      details: { roomType: 'Deluxe Double', address: '10 Rue de Rivoli, Paris' },
    },
  });

  await prisma.reservation.create({
    data: {
      itineraryId: nycTrip.id,
      type: 'FLIGHT',
      provider: 'Delta Airlines',
      externalId: 'DL-98765',
      confirmationCode: 'CONF-XYZ789',
      startDatetime: new Date('2025-07-10T06:00:00Z'),
      endDatetime: new Date('2025-07-10T09:00:00Z'),
      cost: 450,
      details: { flightNumber: 'DL1234', seatClass: 'Economy', from: 'LAX', to: 'JFK' },
    },
  });

  console.log('Seed completed successfully!');
  console.log('\nTest accounts (all passwords: password123):');
  console.log('  alice@example.com');
  console.log('  bob@example.com');
  console.log('  charlie@example.com');
}

seed()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
