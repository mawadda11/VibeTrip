/**
 * Decides whether the weather suits indoor or outdoor activities.
 * Pure function (no API calls) so it is easy to read and test.
 */

// OpenWeather "main" conditions that make outdoor outings unpleasant or unsafe.
// Full list: https://openweathermap.org/weather-conditions
const BAD_CONDITIONS = {
  Thunderstorm: 'thunderstorms',
  Drizzle: 'drizzle',
  Rain: 'rain',
  Snow: 'snow',
  Dust: 'dust',
  Sand: 'a sandstorm',
  Smoke: 'smoke',
  Ash: 'volcanic ash',
  Squall: 'strong squalls',
  Tornado: 'a tornado',
};

// Comfortable limits for being outside (based on the "feels like" temperature).
export const OUTDOOR_LIMITS = {
  minFeelsLike: 12, // °C
  maxFeelsLike: 35, // °C - common in Saudi summers, so this matters a lot
  maxWindSpeed: 10, // m/s (about 36 km/h)
};

/**
 * @param {{main:string, feelsLike:number, windSpeed:number}} weather
 * @returns {{setting:'indoor'|'outdoor', reason:string}}
 */
export function getActivityAdvice({ main, feelsLike, windSpeed }) {
  if (BAD_CONDITIONS[main]) {
    return { setting: 'indoor', reason: `Expect ${BAD_CONDITIONS[main]}, so indoor places are a better choice.` };
  }
  if (feelsLike > OUTDOOR_LIMITS.maxFeelsLike) {
    return { setting: 'indoor', reason: `It feels very hot (${feelsLike}°C). Try indoor places or go out in the evening.` };
  }
  if (feelsLike < OUTDOOR_LIMITS.minFeelsLike) {
    return { setting: 'indoor', reason: `It feels cold (${feelsLike}°C). Indoor places will be more comfortable.` };
  }
  if (windSpeed > OUTDOOR_LIMITS.maxWindSpeed) {
    return { setting: 'indoor', reason: 'Strong winds today, so indoor places are a better choice.' };
  }
  return { setting: 'outdoor', reason: 'Pleasant weather, great for outdoor activities.' };
}
