/**
 * Explore: live Geoapify places + OpenWeather weather for a Saudi city, with
 * mood, search, budget, time and category filters, and saving to "My plans".
 * Follows designs/explore.png.
 *
 * Data flow:
 * - mood / city / time radius change  -> new Geoapify search (network)
 * - city change                       -> new OpenWeather request (network)
 * - search text / budget / category   -> filtered in the browser (no network)
 */
import { SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ExploreFilters from '../components/explore/ExploreFilters';
import PlaceCard from '../components/places/PlaceCard';
import WeatherCard from '../components/weather/WeatherCard';
import { useSavedPlans } from '../hooks/useSavedPlans';
import { getPlacePhotos } from '../services/photoService';
import { getCityCoordinates, getPlacesForMood } from '../services/placesService';
import { getCurrentWeather } from '../services/weatherService';
import {
  BUDGET_OPTIONS,
  CITIES,
  DEFAULT_CITY,
  MOOD_IDS,
  TIME_OPTIONS,
} from '../utils/constants';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { filterPlaces, getCategoryGroups, sortForWeather } from '../utils/placeFilters';
import './ExplorePage.css';

const DEFAULT_FILTERS = { mood: 'all', city: DEFAULT_CITY, budget: 'any', time: 'any', query: '', group: 'all' };

/** Reads mood and city from the URL (e.g. links from the Home page), if valid. */
function getInitialFilters(searchParams) {
  const mood = searchParams.get('mood');
  const city = searchParams.get('city');
  return {
    ...DEFAULT_FILTERS,
    mood: MOOD_IDS.includes(mood) ? mood : 'all',
    city: CITIES.includes(city) ? city : DEFAULT_CITY,
  };
}

function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => getInitialFilters(searchParams));

  const [places, setPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(true);
  const [placesError, setPlacesError] = useState('');
  // Which search the shown results belong to ("city|mood|radius"); also helps automated tests.
  const [loadedFor, setLoadedFor] = useState('');
  // Weather result remembers its city, so an old city's weather is never shown.
  const [weatherResult, setWeatherResult] = useState({ city: '', data: null, error: '' });
  const [photos, setPhotos] = useState({});

  const { savedPlaceIds, save, removeByPlaceId, error: plansError } = useSavedPlans();
  const [savingIds, setSavingIds] = useState(new Set());
  const [saveError, setSaveError] = useState('');

  const timeOption = TIME_OPTIONS.find((option) => option.id === filters.time);
  const budgetOption = BUDGET_OPTIONS.find((option) => option.id === filters.budget);

  // Keep mood and city in the URL so a search can be shared or bookmarked.
  useEffect(() => {
    setSearchParams({ mood: filters.mood, city: filters.city }, { replace: true });
  }, [filters.mood, filters.city, setSearchParams]);

  // 1. Places (Geoapify): reload when mood, city or search radius changes.
  useEffect(() => {
    let ignore = false; // ignore late answers if the user changed filters meanwhile
    const searchKey = `${filters.city}|${filters.mood}|${timeOption.radius}`;

    async function loadPlaces() {
      setPlacesLoading(true);
      setPlacesError('');
      try {
        const coords = await getCityCoordinates(filters.city);
        const result = await getPlacesForMood(coords, filters.mood, timeOption.radius);
        if (!ignore) setPlaces(result);
      } catch (error) {
        if (!ignore) {
          setPlaces([]);
          setPlacesError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoadedFor(searchKey);
          setPlacesLoading(false);
        }
      }
    }

    loadPlaces();
    return () => {
      ignore = true;
    };
  }, [filters.city, filters.mood, timeOption.radius]);

  // 2. Weather (OpenWeather): reload when the city changes.
  useEffect(() => {
    let ignore = false;
    const city = filters.city;

    getCityCoordinates(city)
      .then(getCurrentWeather)
      .then((data) => {
        if (!ignore) setWeatherResult({ city, data, error: '' });
      })
      .catch((error) => {
        if (!ignore) setWeatherResult({ city, data: null, error: `Live weather is unavailable: ${error.message}` });
      });

    return () => {
      ignore = true;
    };
  }, [filters.city]);

  // 3. Verified photos (Wikimedia Commons), keyed by place id.
  //    Optional extra: if it fails, cards simply keep their generic illustration.
  useEffect(() => {
    let ignore = false;
    getPlacePhotos(places)
      .then((result) => {
        if (!ignore) setPhotos((current) => ({ ...current, ...result }));
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [places]);

  const isCurrentWeather = weatherResult.city === filters.city;
  const weather = isCurrentWeather ? weatherResult.data : null;
  const weatherError = isCurrentWeather ? weatherResult.error : '';

  function updateFilters(changes) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  // Filtering and sorting happen in the browser - no extra API calls.
  const categoryGroups = useMemo(() => getCategoryGroups(places), [places]);
  const activeGroup = categoryGroups.includes(filters.group) ? filters.group : 'all';
  const visiblePlaces = useMemo(() => {
    const filtered = filterPlaces(places, {
      query: filters.query,
      group: activeGroup,
      maxCostTier: budgetOption.maxTier,
      maxHours: timeOption.maxHours,
    });
    return sortForWeather(filtered, weather?.advice.setting);
  }, [places, filters.query, activeGroup, budgetOption.maxTier, timeOption.maxHours, weather]);

  async function handleToggleSave(place) {
    setSaveError('');
    setSavingIds((current) => new Set(current).add(place.id));
    try {
      if (savedPlaceIds.has(place.id)) {
        await removeByPlaceId(place.id);
      } else {
        await save(place, filters.city);
      }
    } catch (error) {
      setSaveError(`Could not update your saved plans. ${getFirebaseErrorMessage(error)}`);
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(place.id);
        return next;
      });
    }
  }

  const hasActiveClientFilters =
    filters.query || activeGroup !== 'all' || filters.budget !== 'any' || filters.time !== 'any';

  return (
    <div className="container">
      <div className="explore-header">
        <div>
          <h1 className="text-headline-lg">Explore places in Saudi Arabia</h1>
          <p className="page-header__subtitle">
            Real places filtered by your mood, city, SAR budget and available time — paired with live
            weather conditions.
          </p>
        </div>
        {weather && <WeatherCard weather={weather} />}
      </div>

      <Alert type="info">{weatherError}</Alert>

      <ExploreFilters
        filters={{ ...filters, group: activeGroup }}
        onChange={updateFilters}
        categoryGroups={categoryGroups}
        resultCount={placesLoading ? 0 : visiblePlaces.length}
      />

      <Alert type="error">{saveError || plansError}</Alert>

      {weather?.advice.setting === 'indoor' && !placesLoading && visiblePlaces.length > 0 && (
        <Alert type="info">Indoor day: {weather.advice.reason} Indoor places are shown first.</Alert>
      )}

      <section
        className="explore-results"
        aria-labelledby="results-title"
        aria-busy={placesLoading}
        data-loaded-for={loadedFor}
      >
        <h2 id="results-title" className="sr-only">
          Suggested places
        </h2>
        {placesLoading && <Loader message="Finding places for you..." />}

        {!placesLoading && placesError && <Alert type="error">{placesError}</Alert>}

        {!placesLoading && !placesError && visiblePlaces.length === 0 && (
          <div className="empty-state">
            <SearchX size={32} aria-hidden="true" />
            <p className="text-title-md">No places match these filters</p>
            <p className="text-body-md">
              {places.length === 0
                ? 'Geoapify has no named places for this mood here yet. Try another mood or city.'
                : 'Try a different search, category, budget or time.'}
            </p>
            {hasActiveClientFilters && (
              <Button
                variant="secondary"
                size="small"
                onClick={() => updateFilters({ query: '', group: 'all', budget: 'any', time: 'any' })}
              >
                Reset filters
              </Button>
            )}
          </div>
        )}

        {!placesLoading && visiblePlaces.length > 0 && (
          <div className="grid places-grid">
            {visiblePlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                photo={photos[place.id]}
                saved={savedPlaceIds.has(place.id)}
                saving={savingIds.has(place.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ExplorePage;
