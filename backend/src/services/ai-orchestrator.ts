import { config } from '../config';
import { calculateDaysBetween } from '../utils/helpers';

interface GenerateInput {
  destination: string;
  startDate: Date;
  endDate: Date;
  budget: number;
  pace: 'RELAXED' | 'MODERATE' | 'INTENSE';
  interests: string[];
}

interface GeneratedPlace {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  googlePlaceId?: string;
  category?: string;
  rating?: number;
  imageUrl?: string;
}

interface GeneratedActivity {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  cost: number;
  category: string;
  isHiddenGem: boolean;
  sortOrder: number;
  place?: GeneratedPlace;
}

interface GeneratedDay {
  dayNumber: number;
  date: string;
  notes?: string;
  activities: GeneratedActivity[];
}

interface GeneratedItinerary {
  days: GeneratedDay[];
}

function buildPrompt(input: GenerateInput): string {
  const numDays = calculateDaysBetween(input.startDate, input.endDate);
  const paceDescriptions: Record<string, string> = {
    RELAXED: 'relaxed pace with 2-3 activities per day, plenty of free time',
    MODERATE: 'moderate pace with 3-5 activities per day, balanced schedule',
    INTENSE: 'intense pace with 5-7 activities per day, packed schedule',
  };

  return `You are an expert travel planner. Create a detailed day-by-day itinerary for a trip to ${input.destination}.

Trip Details:
- Destination: ${input.destination}
- Number of days: ${numDays}
- Start date: ${input.startDate.toISOString().split('T')[0]}
- End date: ${input.endDate.toISOString().split('T')[0]}
- Budget: $${input.budget}
- Pace: ${paceDescriptions[input.pace] || paceDescriptions.MODERATE}
- Interests: ${input.interests.length > 0 ? input.interests.join(', ') : 'general sightseeing and local experiences'}

For each day, provide activities with:
- title: Name of the activity/place
- description: Brief description
- startTime: ISO datetime string for that day
- endTime: ISO datetime string for that day
- cost: Estimated cost in USD
- category: One of ATTRACTION, FOOD, TRANSPORT, ACCOMMODATION, EVENT
- isHiddenGem: boolean indicating if it's an off-the-beaten-path location
- sortOrder: order within the day (0, 1, 2, ...)
- place: object with name, address, latitude, longitude, category, rating (0-5)

Return ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "days": [
    {
      "dayNumber": 1,
      "date": "YYYY-MM-DD",
      "notes": "optional day notes",
      "activities": [...]
    }
  ]
}`;
}

function parseLLMResponse(response: string): GeneratedItinerary | null {
  try {
    const cleaned = response.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed.days && Array.isArray(parsed.days) && parsed.days.length > 0) {
      return parsed as GeneratedItinerary;
    }
    return null;
  } catch {
    return null;
  }
}

async function callOpenAI(prompt: string): Promise<string | null> {
  if (!config.ai.openaiApiKey) return null;

  try {
    const { default: OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: config.ai.openaiApiKey });

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a travel planning expert. Always respond with valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    return response.choices[0]?.message?.content || null;
  } catch (err) {
    console.error('OpenAI API error:', (err as Error).message);
    return null;
  }
}

async function callClaude(prompt: string): Promise<string | null> {
  if (!config.ai.claudeApiKey) return null;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.ai.claudeApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-opus-20240229',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json() as { content?: { text: string }[] };
    return data.content?.[0]?.text || null;
  } catch (err) {
    console.error('Claude API error:', (err as Error).message);
    return null;
  }
}

function generateRuleBased(input: GenerateInput): GeneratedItinerary {
  const numDays = calculateDaysBetween(input.startDate, input.endDate);
  const activitiesPerDay = input.pace === 'RELAXED' ? 3 : input.pace === 'INTENSE' ? 6 : 4;
  const baseHour = input.pace === 'RELAXED' ? 9 : 8;

  const days: GeneratedDay[] = [];

  for (let d = 0; d < numDays; d++) {
    const currentDate = new Date(input.startDate.getTime() + d * 86400000);
    const dateStr = currentDate.toISOString().split('T')[0];

    const activities: GeneratedActivity[] = [];
    const categories = ['ATTRACTION', 'FOOD', 'ATTRACTION', 'FOOD', 'TRANSPORT', 'EVENT'];
    const mealNames = ['Breakfast', 'Lunch', 'Dinner'];

    for (let a = 0; a < activitiesPerDay; a++) {
      const hour = baseHour + a * 3;
      const category = categories[a % categories.length];
      const isMeal = category === 'FOOD';
      const mealIndex = isMeal ? Math.min(Math.floor(a / 1), 2) : 0;

      const activity: GeneratedActivity = {
        title: isMeal
          ? `${mealNames[mealIndex]} at local restaurant`
          : `Explore ${input.destination} - Activity ${a + 1}`,
        description: isMeal
          ? `Enjoy ${mealNames[mealIndex].toLowerCase()} at a recommended local spot in ${input.destination}`
          : `Discover the sights and sounds of ${input.destination}`,
        startTime: `${dateStr}T${String(hour).padStart(2, '0')}:00:00.000Z`,
        endTime: `${dateStr}T${String(hour + 2).padStart(2, '0')}:00:00.000Z`,
        cost: isMeal ? 25 : category === 'TRANSPORT' ? 15 : 0,
        category,
        isHiddenGem: a === activitiesPerDay - 1,
        sortOrder: a,
        place: {
          name: isMeal
            ? `Local Eatery in ${input.destination}`
            : `${input.destination} ${category === 'ATTRTRACTION' ? 'Attraction' : category.charAt(0) + category.slice(1).toLowerCase()} Spot`,
          address: `${input.destination} City Center`,
          latitude: 40.7128 + (Math.random() - 0.5) * 0.1,
          longitude: -74.006 + (Math.random() - 0.5) * 0.1,
          category,
          rating: 4.0 + Math.random(),
        },
      };

      activities.push(activity);
    }

    days.push({
      dayNumber: d + 1,
      date: dateStr,
      notes: d === 0 ? `Arrival day in ${input.destination}` : d === numDays - 1 ? `Last day in ${input.destination}` : undefined,
      activities,
    });
  }

  return { days };
}

export async function generateItineraryWithAI(input: GenerateInput): Promise<GeneratedItinerary> {
  const prompt = buildPrompt(input);

  let response: string | null = null;

  response = await callOpenAI(prompt);
  if (!response) {
    response = await callClaude(prompt);
  }

  if (response) {
    const parsed = parseLLMResponse(response);
    if (parsed) {
      return parsed;
    }
  }

  console.warn('LLM unavailable or returned invalid response, using rule-based fallback');
  return generateRuleBased(input);
}
