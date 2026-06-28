import { calculateDaysBetween, generateId, parseDecimal, sanitizeString } from '../utils/helpers';

// Mock Prisma
jest.mock('../config/database', () => {
  const mockPrisma = {
    user: { findUnique: jest.fn() },
    itinerary: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    day: { findFirst: jest.fn(), create: jest.fn(), createMany: jest.fn() },
    activity: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), findMany: jest.fn() },
    place: { upsert: jest.fn() },
    collaborator: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };
  return { __esModule: true, default: mockPrisma };
});

// Mock pubsub
jest.mock('../services/pubsub', () => ({
  pubsub: { publish: jest.fn() },
  ITINERARY_UPDATED: 'ITINERARY_UPDATED',
}));

describe('Itinerary Utilities', () => {
  describe('calculateDaysBetween', () => {
    it('should calculate correct number of days', () => {
      const start = new Date('2025-06-15');
      const end = new Date('2025-06-20');
      expect(calculateDaysBetween(start, end)).toBe(5);
    });

    it('should return at least 1 day for same day', () => {
      const date = new Date('2025-06-15');
      expect(calculateDaysBetween(date, date)).toBe(1);
    });
  });

  describe('generateId', () => {
    it('should generate a valid UUID', () => {
      const id = generateId();
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    });

    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
    });
  });

  describe('parseDecimal', () => {
    it('should parse valid numbers', () => {
      expect(parseDecimal(100)).toBe(100);
      expect(parseDecimal('50.50')).toBe(50.5);
      expect(parseDecimal(99.99)).toBe(99.99);
    });

    it('should handle invalid input', () => {
      expect(parseDecimal('abc')).toBe(0);
      expect(parseDecimal(NaN)).toBe(0);
    });
  });

  describe('sanitizeString', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeString('<script>alert("xss")</script>Hello')).toBe('alert("xss")Hello');
      expect(sanitizeString('<b>Bold</b> text')).toBe('Bold text');
    });

    it('should trim whitespace', () => {
      expect(sanitizeString('  hello  ')).toBe('hello');
    });
  });
});

describe('Itinerary Resolvers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('me query', () => {
    it('should throw when not authenticated', async () => {
      const { itineraryResolvers } = await import('../graphql/resolvers/itinerary');
      await expect(
        itineraryResolvers.Query.me(null, {}, { user: null })
      ).rejects.toThrow('Authentication required');
    });
  });

  describe('itinerary query', () => {
    it('should throw when not authenticated', async () => {
      const { itineraryResolvers } = await import('../graphql/resolvers/itinerary');
      await expect(
        itineraryResolvers.Query.itinerary(null, { id: 'test-id' }, { user: null })
      ).rejects.toThrow('Authentication required');
    });
  });

  describe('createItinerary', () => {
    it('should throw when not authenticated', async () => {
      const { itineraryResolvers } = await import('../graphql/resolvers/itinerary');
      await expect(
        itineraryResolvers.Mutation.createItinerary(
          null,
          { input: { title: 'Test', destination: 'Paris', startDate: '2025-06-15', endDate: '2025-06-20' } },
          { user: null }
        )
      ).rejects.toThrow('Authentication required');
    });
  });

  describe('deleteItinerary', () => {
    it('should throw when not authenticated', async () => {
      const { itineraryResolvers } = await import('../graphql/resolvers/itinerary');
      await expect(
        itineraryResolvers.Mutation.deleteItinerary(null, { id: 'test-id' }, { user: null })
      ).rejects.toThrow('Authentication required');
    });
  });

  describe('generateItinerary', () => {
    it('should throw when not authenticated', async () => {
      const { itineraryResolvers } = await import('../graphql/resolvers/itinerary');
      await expect(
        itineraryResolvers.Mutation.generateItinerary(
          null,
          { input: { destination: 'Paris', startDate: '2025-06-15', endDate: '2025-06-20' } },
          { user: null }
        )
      ).rejects.toThrow('Authentication required');
    });
  });
});
