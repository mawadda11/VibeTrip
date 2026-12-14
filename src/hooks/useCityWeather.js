/**
 * Loads live weather for one city (used by the Home destination cards).
 * Returns { weather, error }; weather stays null while loading or on error.
 */
import { useEffect, useState } from 'react';
import { getCityCoordinates } from '../services/placesService';
import { getCurrentWeather } from '../services/weatherService';

export function useCityWeather(city) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getCityCoordinates(city)
      .then(getCurrentWeather)
      .then((result) => {
        if (!ignore) setWeather(result);
      })
      .catch((loadError) => {
        if (!ignore) setError(loadError.message);
      });
    return () => {
      ignore = true;
    };
  }, [city]);

  return { weather, error };
}
