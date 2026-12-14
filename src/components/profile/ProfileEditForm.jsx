/**
 * Form for editing the profile: name, city, short bio and favourite moods.
 */
import { useState } from 'react';
import { CITIES, MOODS, PROFILE_LIMITS } from '../../utils/constants';
import { focusFirstError } from '../../utils/focusFirstError';
import { hasNoErrors, validateMaxLength, validateRequired } from '../../utils/validators';
import Button from '../common/Button';
import FormField from '../common/FormField';
import MoodIcon from '../common/MoodIcon';

function ProfileEditForm({ profile, saving, onSave, onCancel }) {
  const [form, setForm] = useState({
    displayName: profile.displayName,
    city: profile.city,
    bio: profile.bio,
    favoriteMoods: profile.favoriteMoods,
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function toggleMood(moodId) {
    setForm((previous) => ({
      ...previous,
      favoriteMoods: previous.favoriteMoods.includes(moodId)
        ? previous.favoriteMoods.filter((id) => id !== moodId)
        : [...previous.favoriteMoods, moodId],
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const name = form.displayName.trim();
    const newErrors = {
      displayName:
        validateRequired(name, 'Name') || validateMaxLength(name, PROFILE_LIMITS.nameMax, 'Name'),
      bio: validateMaxLength(form.bio.trim(), PROFILE_LIMITS.bioMax, 'Bio'),
    };
    setErrors(newErrors);
    if (!hasNoErrors(newErrors)) {
      focusFirstError(newErrors, { displayName: 'profile-name', bio: 'profile-bio' });
      return;
    }

    onSave({ ...form, displayName: name, bio: form.bio.trim() });
  }

  return (
    <form className="form profile-edit" onSubmit={handleSubmit} noValidate aria-label="Edit profile">
      <div className="form-row">
        <FormField
          id="profile-name"
          name="displayName"
          label="Name"
          maxLength={PROFILE_LIMITS.nameMax}
          autoComplete="name"
          value={form.displayName}
          onChange={handleChange}
          error={errors.displayName}
        />
        <FormField id="profile-city" name="city" as="select" label="Home city" value={form.city} onChange={handleChange}>
          <option value="">Not set</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </FormField>
      </div>

      <FormField
        id="profile-bio"
        name="bio"
        as="textarea"
        label="Short bio"
        placeholder="What kind of outings do you enjoy?"
        maxLength={PROFILE_LIMITS.bioMax}
        hint={`${form.bio.length}/${PROFILE_LIMITS.bioMax} characters`}
        value={form.bio}
        onChange={handleChange}
        error={errors.bio}
      />

      <fieldset className="profile-edit__moods">
        <legend className="form-field__label">Favourite moods</legend>
        <div className="chip-group">
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              type="button"
              className={`chip chip--${mood.id}`}
              aria-pressed={form.favoriteMoods.includes(mood.id)}
              onClick={() => toggleMood(mood.id)}
            >
              <MoodIcon mood={mood.id} size={15} />
              {mood.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="profile-edit__actions">
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

export default ProfileEditForm;
