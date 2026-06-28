import axios from 'axios';
import { config } from '../config';
import { cacheGet, cacheSet } from './redis';

interface WeatherForecast {
  date: string;
  tempHigh: number;
  tempLow: number;
  condition: string;
  icon: string;
}

interface EventInfo {
  id: string;
  name: string;
  date: string;
  venue: string;
  url: string;
  category: string;
}

interface BookingOption {
  provider: string;
  type: string;
  price: number;
  currency: string;
  availability: boolean;
}

export async function fetchWeatherForecast(lat: number, lng: number): Promise<WeatherForecast[]> {
  const cacheKey = `weather:${lat}:${lng}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  if (!config.externalApis.openweathermap) {
    return generateFallbackWeather();
  }

  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        lat,
        lon: lng,
        appid: config.externalApis.openweathermap,
        units: 'metric',
      },
      timeout: 5000,
    });

    const daily: Record<string, WeatherForecast> = {};
    for (const item of response.data.list) {
      const date = item.dt_txt.split(' ')[0];
      if (!daily[date]) {
        daily[date] = {
          date,
          tempHigh: item.main.temp_max,
          tempLow: item.main.temp_min,
          condition: item.weather[0].description,
          icon: item.weather[0].icon,
        };
      } else {
        daily[date].tempHigh = Math.max(daily[date].tempHigh, item.main.temp_max);
        daily[date].tempLow = Math.min(daily[date].tempLow, item.main.temp_min);
      }
    }

    const result = Object.values(daily).slice(0, 5);
    await cacheSet(cacheKey, JSON.stringify(result), 1800);
    return result;
  } catch (err) {
    console.warn('Weather API error:', (err as Error).message);
    return generateFallbackWeather();
  }
}

function generateFallbackWeather(): WeatherForecast[] {
  const forecasts: WeatherForecast[] = [];
  const conditions = ['clear sky', 'few clouds', 'scattered clouds', 'broken clouds', 'light rain'];
  for (let i = 0; i < 5; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    forecasts.push({
      date: date.toISOString().split('T')[0],
      tempHigh: 22 + Math.round(Math.random() * 10),
      tempLow: 12 + Math.round(Math.random() * 6),
      condition: conditions[i % conditions.length],
      icon: '01d',
    });
  }
  return forecasts;
}

export async function fetchEvents(lat: number, lng: number, radius = 50): Promise<EventInfo[]> {
  const cacheKey = `events:${lat}:${lng}:${radius}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  const promises: Promise<EventInfo[]>[] = [];

  if (config.externalApis.ticketmaster) {
    promises.push(fetchTicketmasterEvents(lat, lng, radius));
  }
  if (config.externalApis.eventbrite) {
    promises.push(fetchEventbriteEvents(lat, lng));
  }

  if (promises.length === 0) {
    return generateFallbackEvents();
  }

  try {
    const results = await Promise.allSettled(promises);
    const events: EventInfo[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        events.push(...result.value);
      }
    }

    if (events.length > 0) {
      await cacheSet(cacheKey, JSON.stringify(events), 3600);
      return events;
    }
  } catch {
    // Fallback
  }

  return generateFallbackEvents();
}

async function fetchTicketmasterEvents(lat: number, lng: number, radius: number): Promise<EventInfo[]> {
  const response = await axios.get('https://app.ticketmaster.com/discovery/v2/events.json', {
    params: {
      apikey: config.externalApis.ticketmaster,
      latlong: `${lat},${lng}`,
      radius,
      unit: 'km',
      size: 20,
    },
    timeout: 5000,
  });

    const events = response.data?._embedded?.events || [];
    return events.map((e: any) => ({
      id: e.id as string,
      name: e.name as string,
      date: (e.dates?.start?.localDate as string) || '',
      venue: (e._embedded?.venues?.[0]?.name as string) || '',
      url: e.url as string,
      category: (e.classifications?.[0]?.segment?.name as string) || 'General',
    }));
}

async function fetchEventbriteEvents(lat: number, lng: number): Promise<EventInfo[]> {
  const response = await axios.get('https://www.eventbriteapi.com/v3/events/search/', {
    params: {
      token: config.externalApis.eventbrite,
      'location.latitude': lat,
      'location.longitude': lng,
      'location.within': '50km',
      expand: 'venue',
    },
    timeout: 5000,
  });

    const events = response.data?.events || [];
    return events.map((e: any) => ({
      id: e.id as string,
      name: e.name?.text as string || '',
      date: (e.start?.local as string)?.split('T')[0] || '',
      venue: e.venue?.name as string || '',
      url: e.url as string,
      category: e.category?.name as string || 'General',
    }));
}

function generateFallbackEvents(): EventInfo[] {
  return [
    { id: '1', name: 'Local City Tour', date: new Date().toISOString().split('T')[0], venue: 'City Center', url: '', category: 'Tour' },
    { id: '2', name: 'Food Festival', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], venue: 'Downtown', url: '', category: 'Food' },
    { id: '3', name: 'Art Exhibition', date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], venue: 'Art Gallery', url: '', category: 'Arts' },
  ];
}

export async function fetchBookingAvailability(
  type: 'hotel' | 'flight' | 'car',
  destination: string,
  checkIn: string,
  checkOut: string
): Promise<BookingOption[]> {
  const cacheKey = `booking:${type}:${destination}:${checkIn}:${checkOut}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  if (!config.externalApis.amadeus.clientId || !config.externalApis.amadeus.clientSecret) {
    return generateFallbackBookings(type);
  }

  try {
    const tokenResponse = await axios.post(
      'https://test.api.amadeus.com/v1/security/oauth2/token',
      `grant_type=client_credentials&client_id=${config.externalApis.amadeus.clientId}&client_secret=${config.externalApis.amadeus.clientSecret}`,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 5000 }
    );

    const accessToken = tokenResponse.data.access_token;

    let endpoint = '';
    const params: Record<string, string | number> = {};

    if (type === 'hotel') {
      endpoint = 'https://test.api.amadeus.com/v2/shopping/hotel-offers';
      params.cityCode = destination;
    } else if (type === 'flight') {
      endpoint = 'https://test.api.amadeus.com/v2/shopping/flight-offers';
      params.originLocationCode = 'NYC';
      params.destinationLocationCode = destination;
      params.departureDate = checkIn;
      params.returnDate = checkOut;
      params.adults = 1;
    }

    if (endpoint) {
      const response = await axios.get(endpoint, {
        params,
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: 5000,
      });

      const results = transformAmadeusResponse(type, response.data);
      await cacheSet(cacheKey, JSON.stringify(results), 3600);
      return results;
    }
  } catch (err) {
    console.warn('Amadeus API error:', (err as Error).message);
  }

  return generateFallbackBookings(type);
}

function transformAmadeusResponse(type: string, data: Record<string, unknown>): BookingOption[] {
  if (type === 'hotel') {
    const offers = data.data as Record<string, unknown>[] || [];
    return offers.slice(0, 5).map((offer) => {
      const hotel = offer.hotel as Record<string, unknown> || {};
      const price = (offer.offers as Record<string, unknown>[])?.[0]?.price as Record<string, unknown> || {};
      return {
        provider: hotel.name as string || 'Hotel',
        type: 'hotel',
        price: parseFloat((price.total as string) || '0'),
        currency: (price.currency as string) || 'USD',
        availability: true,
      };
    });
  }

  if (type === 'flight') {
    const offers = data.data as Record<string, unknown>[] || [];
    return offers.slice(0, 5).map((offer) => {
      const price = offer.price as Record<string, unknown> || {};
      return {
        provider: (offer.validatingAirlineCodes as string[])?.[0] || 'Airline',
        type: 'flight',
        price: parseFloat((price.total as string) || '0'),
        currency: (price.currency as string) || 'USD',
        availability: true,
      };
    });
  }

  return [];
}

function generateFallbackBookings(type: string): BookingOption[] {
  const providers: Record<string, string[]> = {
    hotel: ['Marriott', 'Hilton', 'Hyatt', 'Airbnb', 'Booking.com'],
    flight: ['Delta', 'United', 'American', 'JetBlue', 'Southwest'],
    car: ['Hertz', 'Avis', 'Enterprise', 'Budget', 'Sixt'],
  };

  return (providers[type] || providers.hotel).map((name) => ({
    provider: name,
    type,
    price: Math.round(100 + Math.random() * 400),
    currency: 'USD',
    availability: true,
  }));
}

export async function fetchExternalData(lat: number, lng: number) {
  const [weather, events] = await Promise.allSettled([
    fetchWeatherForecast(lat, lng),
    fetchEvents(lat, lng),
  ]);

  return {
    weather: weather.status === 'fulfilled' ? weather.value : generateFallbackWeather(),
    events: events.status === 'fulfilled' ? events.value : generateFallbackEvents(),
  };
}
