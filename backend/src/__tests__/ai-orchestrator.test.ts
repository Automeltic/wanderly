import { generateItineraryWithAI } from '../services/ai-orchestrator';

describe('AI Orchestrator', () => {
  describe('generateItineraryWithAI', () => {
    it('should return a valid itinerary structure with rule-based fallback', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Paris, France',
        startDate: new Date('2025-06-15'),
        endDate: new Date('2025-06-18'),
        budget: 2000,
        pace: 'MODERATE',
        interests: ['art', 'food', 'history'],
      });

      expect(result).toBeDefined();
      expect(result.days).toBeDefined();
      expect(Array.isArray(result.days)).toBe(true);
      expect(result.days.length).toBeGreaterThan(0);
    });

    it('should generate correct number of days', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Tokyo, Japan',
        startDate: new Date('2025-09-01'),
        endDate: new Date('2025-09-05'),
        budget: 3000,
        pace: 'RELAXED',
        interests: ['culture', 'technology'],
      });

      expect(result.days.length).toBe(4);
    });

    it('should include activities for each day', async () => {
      const result = await generateItineraryWithAI({
        destination: 'New York City',
        startDate: new Date('2025-07-10'),
        endDate: new Date('2025-07-12'),
        budget: 1500,
        pace: 'INTENSE',
        interests: ['shopping', 'museums'],
      });

      for (const day of result.days) {
        expect(day.activities).toBeDefined();
        expect(Array.isArray(day.activities)).toBe(true);
        expect(day.activities.length).toBeGreaterThan(0);
      }
    });

    it('should have valid activity structure', async () => {
      const result = await generateItineraryWithAI({
        destination: 'London, UK',
        startDate: new Date('2025-08-01'),
        endDate: new Date('2025-08-03'),
        budget: 1000,
        pace: 'MODERATE',
        interests: ['history'],
      });

      for (const day of result.days) {
        for (const activity of day.activities) {
          expect(activity.title).toBeDefined();
          expect(typeof activity.title).toBe('string');
          expect(activity.title.length).toBeGreaterThan(0);

          expect(activity.startTime).toBeDefined();
          expect(activity.endTime).toBeDefined();
          expect(activity.category).toBeDefined();
          expect(['ATTRACTION', 'FOOD', 'TRANSPORT', 'ACCOMMODATION', 'EVENT']).toContain(activity.category);

          expect(typeof activity.cost).toBe('number');
          expect(typeof activity.isHiddenGem).toBe('boolean');
          expect(typeof activity.sortOrder).toBe('number');
        }
      }
    });

    it('should include place information in activities', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Barcelona, Spain',
        startDate: new Date('2025-10-01'),
        endDate: new Date('2025-10-03'),
        budget: 2000,
        pace: 'RELAXED',
        interests: ['architecture', 'food'],
      });

      for (const day of result.days) {
        for (const activity of day.activities) {
          if (activity.place) {
            expect(activity.place.name).toBeDefined();
            expect(activity.place.address).toBeDefined();
            expect(typeof activity.place.latitude).toBe('number');
            expect(typeof activity.place.longitude).toBe('number');
          }
        }
      }
    });

    it('should adjust activity count based on pace', async () => {
      const relaxedResult = await generateItineraryWithAI({
        destination: 'Bali, Indonesia',
        startDate: new Date('2025-11-01'),
        endDate: new Date('2025-11-03'),
        budget: 1500,
        pace: 'RELAXED',
        interests: ['beach', 'yoga'],
      });

      const intenseResult = await generateItineraryWithAI({
        destination: 'Bali, Indonesia',
        startDate: new Date('2025-11-01'),
        endDate: new Date('2025-11-03'),
        budget: 1500,
        pace: 'INTENSE',
        interests: ['beach', 'yoga'],
      });

      const relaxedAvg = relaxedResult.days.reduce((sum, d) => sum + d.activities.length, 0) / relaxedResult.days.length;
      const intenseAvg = intenseResult.days.reduce((sum, d) => sum + d.activities.length, 0) / intenseResult.days.length;

      expect(intenseAvg).toBeGreaterThanOrEqual(relaxedAvg);
    });

    it('should handle single-day trips', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Rome, Italy',
        startDate: new Date('2025-12-25'),
        endDate: new Date('2025-12-25'),
        budget: 500,
        pace: 'MODERATE',
        interests: ['history'],
      });

      expect(result.days.length).toBe(1);
      expect(result.days[0].dayNumber).toBe(1);
    });

    it('should handle empty interests', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Dubai, UAE',
        startDate: new Date('2025-05-01'),
        endDate: new Date('2025-05-04'),
        budget: 5000,
        pace: 'INTENSE',
        interests: [],
      });

      expect(result.days.length).toBe(3);
      for (const day of result.days) {
        expect(day.activities.length).toBeGreaterThan(0);
      }
    });

    it('should handle zero budget', async () => {
      const result = await generateItineraryWithAI({
        destination: 'Berlin, Germany',
        startDate: new Date('2025-04-01'),
        endDate: new Date('2025-04-03'),
        budget: 0,
        pace: 'MODERATE',
        interests: ['history', 'art'],
      });

      expect(result.days.length).toBe(2);
      for (const day of result.days) {
        for (const activity of day.activities) {
          expect(typeof activity.cost).toBe('number');
        }
      }
    });
  });
});
