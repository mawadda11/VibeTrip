/**
 * Search and filters for the Groups page (designs/groups.png):
 * text search, mood, city, date range and availability.
 * Filters apply instantly; GroupsPage owns the filter state.
 */
import { Search, X } from 'lucide-react';
import {
  CITIES,
  DEFAULT_GROUP_FILTERS,
  GROUP_AVAILABILITY_OPTIONS,
  GROUP_DATE_OPTIONS,
  MOODS,
} from '../../utils/constants';
import Button from '../common/Button';
import FormField from '../common/FormField';

function GroupFilters({ filters, onChange, resultCount }) {
  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });
  const isFiltered = Object.keys(DEFAULT_GROUP_FILTERS).some((key) => filters[key] !== DEFAULT_GROUP_FILTERS[key]);

  return (
    <section className="card group-filters" aria-label="Search and filter groups">
      <div className="group-filters__search">
        <FormField
          id="group-search"
          type="search"
          label="Search groups"
          icon={Search}
          placeholder="Search by title or description…"
          value={filters.query}
          onChange={set('query')}
        />
      </div>
      <FormField id="group-mood" as="select" label="Mood" value={filters.mood} onChange={set('mood')}>
        <option value="all">All moods</option>
        {MOODS.map((mood) => (
          <option key={mood.id} value={mood.id}>
            {mood.label}
          </option>
        ))}
      </FormField>
      <FormField id="group-city" as="select" label="City" value={filters.city} onChange={set('city')}>
        <option value="all">All cities</option>
        {CITIES.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </FormField>
      <FormField id="group-date" as="select" label="Date" value={filters.date} onChange={set('date')}>
        {GROUP_DATE_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </FormField>
      <FormField
        id="group-availability"
        as="select"
        label="Availability"
        value={filters.availability}
        onChange={set('availability')}
      >
        {GROUP_AVAILABILITY_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </FormField>

      <div className="group-filters__footer">
        <p className="group-filters__count" role="status">
          <span className="mono">{resultCount}</span> {resultCount === 1 ? 'group' : 'groups'} found
        </p>
        {isFiltered && (
          <Button variant="ghost" size="small" onClick={() => onChange(DEFAULT_GROUP_FILTERS)}>
            <X size={14} aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </section>
  );
}

export default GroupFilters;
