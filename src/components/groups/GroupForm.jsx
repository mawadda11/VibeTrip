/**
 * Create / edit form for a social outing group (designs/create-group.png).
 * Used by CreateGroupPage and by the organizer's "Edit group" on GroupDetailsPage.
 * Validation lives in utils/validators.js (validateGroup) and mirrors firestore.rules.
 */
import { Send } from 'lucide-react';
import { useState } from 'react';
import { CITIES, GROUP_LIMITS, MAX_GROUP_SIZE, MIN_GROUP_SIZE, MOODS } from '../../utils/constants';
import { focusFirstError } from '../../utils/focusFirstError';
import { saudiToday, toSaudiDate } from '../../utils/groupUtils';
import { hasNoErrors, validateGroup } from '../../utils/validators';
import Alert from '../common/Alert';
import Button from '../common/Button';
import FormField from '../common/FormField';
import MeetingPlacePicker from './MeetingPlacePicker';
import './GroupForm.css';

const EMPTY_GROUP_FORM = {
  title: '',
  description: '',
  mood: '',
  city: '',
  date: '',
  time: '',
  maxParticipants: '6',
  meetingPlace: null,
};

// The order of fields on screen - used to focus the first field with an error.
const FIELD_IDS = {
  title: 'group-title',
  description: 'group-description',
  mood: 'group-mood-select',
  city: 'group-city-select',
  date: 'group-date-input',
  time: 'group-time-input',
  maxParticipants: 'group-max',
};

function GroupForm({ initialValues = EMPTY_GROUP_FORM, memberCount = 1, submitting, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  function update(name, value) {
    setValues((current) => {
      const next = { ...current, [name]: value };
      // A meeting place belongs to one city and mood: choose again after changing them.
      if ((name === 'city' || name === 'mood') && value !== current[name]) next.meetingPlace = null;
      return next;
    });
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  const handleChange = (event) => update(event.target.name, event.target.value);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateGroup(values, { memberCount });
    setErrors(nextErrors);
    if (!hasNoErrors(nextErrors)) {
      focusFirstError(nextErrors, FIELD_IDS);
      return;
    }
    onSubmit({ ...values, dateTime: toSaudiDate(values.date, values.time) });
  }

  const showSummary = Object.values(errors).some(Boolean);

  return (
    <form className="form group-form" onSubmit={handleSubmit} noValidate>
      <FormField
        id={FIELD_IDS.title}
        name="title"
        label="Group name"
        placeholder="e.g. Sunset coffee & walk"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
        hint={`${GROUP_LIMITS.titleMin}–${GROUP_LIMITS.titleMax} characters.`}
        maxLength={GROUP_LIMITS.titleMax}
        required
      />
      <FormField
        id={FIELD_IDS.description}
        name="description"
        as="textarea"
        rows={4}
        label="Description"
        placeholder="What will you do? Who is it for?"
        value={values.description}
        onChange={handleChange}
        error={errors.description}
        hint={`${values.description.length}/${GROUP_LIMITS.descriptionMax} characters (at least ${GROUP_LIMITS.descriptionMin}).`}
        maxLength={GROUP_LIMITS.descriptionMax}
        required
      />

      <div className="form-row">
        <FormField
          id={FIELD_IDS.mood}
          name="mood"
          as="select"
          label="Mood category"
          value={values.mood}
          onChange={handleChange}
          error={errors.mood}
          required
        >
          <option value="">Choose a mood</option>
          {MOODS.map((mood) => (
            <option key={mood.id} value={mood.id}>
              {mood.label} — {mood.description}
            </option>
          ))}
        </FormField>
        <FormField
          id={FIELD_IDS.city}
          name="city"
          as="select"
          label="City"
          value={values.city}
          onChange={handleChange}
          error={errors.city}
          required
        >
          <option value="">Choose a city</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </FormField>
      </div>

      <div className="form-row">
        <FormField
          id={FIELD_IDS.date}
          name="date"
          type="date"
          label="Planned date"
          min={saudiToday()}
          value={values.date}
          onChange={handleChange}
          error={errors.date}
          required
        />
        <FormField
          id={FIELD_IDS.time}
          name="time"
          type="time"
          label="Start time (Saudi time)"
          value={values.time}
          onChange={handleChange}
          error={errors.time}
          required
        />
      </div>

      <div className="form-row">
        <FormField
          id={FIELD_IDS.maxParticipants}
          name="maxParticipants"
          type="number"
          inputMode="numeric"
          min={Math.max(MIN_GROUP_SIZE, memberCount)}
          max={MAX_GROUP_SIZE}
          label={`Maximum participants (${MIN_GROUP_SIZE}–${MAX_GROUP_SIZE})`}
          value={values.maxParticipants}
          onChange={handleChange}
          error={errors.maxParticipants}
          hint={`Including you. Groups are capped at ${MAX_GROUP_SIZE} people to stay welcoming.`}
          required
        />
      </div>

      <MeetingPlacePicker
        city={values.city}
        mood={values.mood}
        value={values.meetingPlace}
        onChange={(place) => update('meetingPlace', place)}
        error={errors.meetingPlace}
      />

      {showSummary && <Alert type="error">Please fix the highlighted fields.</Alert>}

      <div className="group-form__actions">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          <Send size={16} aria-hidden="true" />
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default GroupForm;
