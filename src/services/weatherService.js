/**
 * OpenWeather integration: current weather for a location.
 * We search by coordinates (from Geoapify) because OpenWeather's city-name
 * search is deprecated and unreliable for names like "AlUla".
 */
import { OPENWEATHER_API_KEY, OPENWEATHER_URL } from '../config/apiConfig';
import { getActivityAdvice } from '../utils/weatherAdvice';
import { createRequestCache } from '../utils/requestCache';
import { fetchJson } from './apiClient';

// OpenWeather updates about every 10 minutes, so asking more often gives the same answer.
const cachedRequest = createRequestCache(10 * 60 * 1000);

/**
 * Returns a simplified weather object (metric units).
 * @param {{name:string, lat:number, lon:number}} location
 */
export async function getCurrentWeather(location) {
  if (!OPENWEATHER_API_KEY) {
    throw new Error('OpenWeather API key is missing. Add VITE_OPENWEATHER_API_KEY to your .env file.');
  }

  const params = new URLSearchParams({
    lat: String(location.lat),
    lon: String(location.lon),
    units: 'metric',
    appid: OPENWEATHER_API_KEY,
  });
  const data = await cachedRequest(`${OPENWEATHER_URL}?${params}`, () => fetchJson(`${OPENWEATHER_URL}?${params}`));

  const condition = data.weather?.[0] || {};
  const weather = {
    city: location.name, // use our city name; OpenWeather may return a district name
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: data.wind?.speed ?? 0,
    description: condition.description || '',
    main: condition.main || '',
    icon: condition.icon ? `https://openweathermap.org/img/wn/${condition.icon}@2x.png` : '',
  };

  return { ...weather, advice: getActivityAdvice(weather) };
}
