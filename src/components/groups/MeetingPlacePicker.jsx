/**
 * Lets the organizer pick a PUBLIC meeting place suggested by Geoapify for the
 * group's city and mood (cafés, malls, parks, museums...). Organizers cannot
 * type a private address - only real public venues from the suggestions.
 */
import { ExternalLink, MapPin, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getMapUrl, getMeetingPlaces } from '../../services/placesService';
import { getPlaceInfo } from '../../utils/placeInfo';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Loader from '../common/Loader';

/** Two places are the same if they have the same name and coordinates. */
function isSamePlace(a, b) {
  return Boolean(a && b) && a.name === b.name && a.lat === b.lat && a.lon === b.lon;
}

function MeetingPlacePicker({ city, mood, value, onChange, error }) {
  const [attempt, setAttempt] = useState(0);
  // Results are stored with the search they belong to, so "loading" can be derived.
  const [result, setResult] = useState({ key: '', places: [], error: '' });
  const searchKey = `${city}|${mood}|${attempt}`;
  const loading = Boolean(city && mood) && result.key !== searchKey;

  useEffect(() => {
    if (!city || !mood) return undefined;
    let ignore = false;
    getMeetingPlaces(city, mood)
      .then((places) => {
        if (!ignore) setResult({ key: searchKey, places, error: '' });
      })
      .catch((loadError) => {
        if (!ignore) setResult({ key: searchKey, places: [], error: loadError.message });
      });
    return () => {
      ignore = true;
    };
  }, [city, mood, searchKey]);

  // When editing, keep the current meeting place visible even if it is not in the new suggestions.
  const places = result.key === searchKey ? result.places : [];
  const options = value && !places.some((place) => isSamePlace(place, value)) ? [value, ...places] : places;

  return (
    <fieldset className="meeting-picker" aria-describedby="meeting-place-note">
      <legend className="form-field__label">Public meeting place</legend>
      <p id="meeting-place-note" className="form-field__hint">
        Suggestions are public venues in {city || 'the selected city'} from OpenStreetMap (via Geoapify).
        Always confirm opening hours and access before the outing - we cannot guarantee a venue is open,
        safe or accessible.
      </p>

      {!city || !mood ? (
        <p className="meeting-picker__empty">Choose a mood and city to see suggestions.</p>
      ) : null}
      {loading && <Loader message="Finding public meeting places..." />}

      {!loading && result.error && (
        <Alert type="error">
          Could not load meeting places. {result.error}{' '}
          <Button variant="secondary" size="small" onClick={() => setAttempt((count) => count + 1)}>
            <RefreshCw size={14} aria-hidden="true" />
            Try again
          </Button>
        </Alert>
      )}

      {!loading && !result.error && city && mood && options.length === 0 && (
        <p className="meeting-picker__empty">
          No public meeting places found for this mood and city. Try another mood or city.
        </p>
      )}

      {!loading && options.length > 0 && (
        <ul className="meeting-picker__list">
          {options.map((place) => {
            const selected = isSamePlace(place, value);
            const id = `meeting-${place.lat}-${place.lon}`.replace(/[^a-z0-9-]/gi, '_');
            return (
              <li key={id} className={`meeting-option ${selected ? 'meeting-option--selected' : ''}`}>
                <input
                  type="radio"
                  id={id}
                  name="meetingPlace"
                  checked={selected}
                  onChange={() => onChange(place)}
                  aria-invalid={Boolean(error)}
                />
                <label htmlFor={id} className="meeting-option__label">
                  <span className="meeting-option__name">
                    {place.name}
                    {place.localName && (
                      <span lang="ar" className="meeting-option__local">
                        {' '}
                        · {place.localName}
                      </span>
                    )}
                  </span>
                  <span className="meeting-option__meta">
                    <MapPin size={13} aria-hidden="true" />
                    {getPlaceInfo(place.category).label}
                    {place.address && ` · ${place.address}`}
                  </span>
                </label>
                <a href={getMapUrl(place)} target="_blank" rel="noreferrer" className="meeting-option__map">
                  Map
                  <ExternalLink size={13} aria-hidden="true" />
                  <span className="sr-only"> for {place.name} (opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p id="meetingPlace-error" className="form-field__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default MeetingPlacePicker;
