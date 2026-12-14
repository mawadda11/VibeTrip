/**
 * Filter panel for the Explore page (designs/explore.png):
 * mood chips, place search, city, budget, available time and category chips.
 * It only shows the controls - ExplorePage owns the filter state.
 */
import { Search } from 'lucide-react';
import { BUDGET_OPTIONS, CITIES, MOODS, TIME_OPTIONS } from '../../utils/constants';
import FormField from '../common/FormField';
import MoodIcon from '../common/MoodIcon';
import './ExploreFilters.css';

function ExploreFilters({ filters, onChange, categoryGroups, resultCount }) {
  const set = (name) => (event) => onChange({ [name]: event.target.value });

  return (
    <section className="explore-filters card" aria-label="Search and filters">
      <fieldset className="explore-filters__moods">
        <legend className="form-field__label">Mood</legend>
        <div className="chip-group">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.mood === 'all'}
            onClick={() => onChange({ mood: 'all' })}
          >
            All moods
          </button>
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              type="button"
              className={`chip chip--${mood.id}`}
              aria-pressed={filters.mood === mood.id}
              onClick={() => onChange({ mood: mood.id })}
            >
              <MoodIcon mood={mood.id} size={15} />
              {mood.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="explore-filters__row">
        <div className="explore-filters__search">
          <FormField
            id="place-search"
            type="search"
            label="Search places"
            icon={Search}
            placeholder="Search by name or Arabic name…"
            value={filters.query}
            onChange={set('query')}
          />
        </div>
        <FormField id="city" as="select" label="City" value={filters.city} onChange={set('city')}>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </FormField>
        <FormField id="budget" as="select" label="Budget (est. SAR)" value={filters.budget} onChange={set('budget')}>
          {BUDGET_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </FormField>
        <FormField id="time" as="select" label="Available time" value={filters.time} onChange={set('time')}>
          {TIME_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </FormField>
      </div>

      <div className="explore-filters__bottom">
        <fieldset className="explore-filters__categories">
          <legend className="form-field__label">Category</legend>
          <div className="chip-group">
            <button
              type="button"
              className="chip"
              aria-pressed={filters.group === 'all'}
              onClick={() => onChange({ group: 'all' })}
            >
              All
            </button>
            {categoryGroups.map((group) => (
              <button
                key={group}
                type="button"
                className="chip"
                aria-pressed={filters.group === group}
                onClick={() => onChange({ group })}
              >
                {group}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="explore-filters__count" aria-live="polite">
          <span className="mono">{resultCount}</span> {resultCount === 1 ? 'place' : 'places'}
        </p>
      </div>

      <p className="explore-filters__note">
        Budget and time are estimates by place type — check the venue before you go.
      </p>
    </section>
  );
}

export default ExploreFilters;
