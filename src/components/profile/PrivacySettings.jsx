/**
 * Privacy settings. Everything is private by default; these switches let the
 * user choose what a group organizer sees when they send a join request.
 * Each change is saved to Firestore immediately.
 */
import { Lock, ShieldCheck } from 'lucide-react';
import Toggle from '../common/Toggle';

function PrivacySettings({ privacy, saving, onChange }) {
  return (
    <section className="card privacy-card" aria-labelledby="privacy-title">
      <h2 id="privacy-title" className="text-title-lg privacy-card__title">
        <ShieldCheck size={20} aria-hidden="true" />
        Privacy settings
      </h2>
      <p className="privacy-card__info">
        <Lock size={14} aria-hidden="true" />
        Your profile, email and saved plans are private. No one else can see them.
      </p>
      <Toggle
        id="privacy-city"
        label="Show my city to group organizers"
        description="Only shared when you request to join a group."
        checked={privacy.showCity}
        disabled={saving}
        onChange={(value) => onChange({ ...privacy, showCity: value })}
      />
      <Toggle
        id="privacy-moods"
        label="Show my favourite moods to group organizers"
        description="Only shared when you request to join a group."
        checked={privacy.showFavoriteMoods}
        disabled={saving}
        onChange={(value) => onChange({ ...privacy, showFavoriteMoods: value })}
      />
    </section>
  );
}

export default PrivacySettings;
