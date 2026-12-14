/**
 * Profile: personal details (editable), saved outing plans and privacy settings.
 * Follows designs/profile.png. Group sections (created, joined, my requests) come from ProfileGroups.
 */
import { BookmarkPlus, MapPin, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import MoodBadge from '../components/common/MoodBadge';
import PrivacySettings from '../components/profile/PrivacySettings';
import ProfileGroups from '../components/profile/ProfileGroups';
import ProfileEditForm from '../components/profile/ProfileEditForm';
import SavedPlanCard from '../components/profile/SavedPlanCard';
import { useAuth } from '../hooks/useAuth';
import { useSavedPlans } from '../hooks/useSavedPlans';
import { getOrCreateUserProfile, updateUserProfile } from '../services/userService';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { getInitials } from '../utils/format';
import './ProfilePage.css';

function ProfilePage() {
  const { user, updateName } = useAuth();
  const { plans, loading: plansLoading, error: plansError, update, remove } = useSavedPlans();

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let ignore = false;
    getOrCreateUserProfile(user)
      .then((result) => {
        if (!ignore) setProfile(result);
      })
      .catch((error) => {
        if (!ignore) setLoadError(getFirebaseErrorMessage(error));
      });
    return () => {
      ignore = true;
    };
  }, [user]);

  /** Saves profile changes to Firestore (and the name to Firebase Auth). */
  async function saveProfile(changes, successText) {
    const next = { ...profile, ...changes };
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await updateUserProfile(user.uid, next);
      if (next.displayName !== user.displayName) await updateName(next.displayName);
      setProfile(next);
      setEditing(false);
      setMessage({ type: 'success', text: successText });
    } catch (error) {
      setMessage({ type: 'error', text: getFirebaseErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <div className="container">
        <Alert type="error">Could not load your profile. {loadError}</Alert>
      </div>
    );
  }

  if (!profile) {
    return <Loader message="Loading your profile..." />;
  }

  return (
    <div className="container">
      <section className="card profile-header" aria-labelledby="profile-title">
        <span className="avatar" aria-hidden="true">
          {getInitials(profile.displayName)}
        </span>
        <div className="profile-header__info">
          <h1 id="profile-title" className="text-headline-md">
            {profile.displayName}
          </h1>
          <p className="text-body-md text-muted">
            {profile.email} <span className="profile-header__private">(only visible to you)</span>
            {profile.city && (
              <>
                {' · '}
                <MapPin size={13} aria-hidden="true" /> {profile.city}, Saudi Arabia
              </>
            )}
          </p>
          {profile.bio && <p className="profile-header__bio">{profile.bio}</p>}
          {profile.favoriteMoods.length > 0 && (
            <div className="chip-group" aria-label="Favourite moods">
              {profile.favoriteMoods.map((mood) => (
                <MoodBadge key={mood} mood={mood} />
              ))}
            </div>
          )}
        </div>
        {!editing && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil size={16} aria-hidden="true" />
            Edit Profile
          </Button>
        )}
      </section>

      <Alert type={message.type || 'info'}>{message.text}</Alert>

      {editing && (
        <section className="card profile-edit-card" aria-label="Edit profile">
          <ProfileEditForm
            profile={profile}
            saving={saving}
            onSave={(changes) => saveProfile(changes, 'Your profile has been updated.')}
            onCancel={() => setEditing(false)}
          />
        </section>
      )}

      <div className="profile-layout">
        <section aria-labelledby="plans-title">
          <div className="section-header">
            <h2 id="plans-title" className="text-headline-md">
              Saved outing plans (<span className="mono">{plans.length}</span>)
            </h2>
            <Link to="/explore" className="link-arrow">
              Explore more →
            </Link>
          </div>

          <Alert type="error">{plansError}</Alert>
          {plansLoading && <Loader message="Loading your plans..." />}

          {!plansLoading && plans.length === 0 && (
            <div className="empty-state">
              <BookmarkPlus size={32} aria-hidden="true" />
              <p className="text-title-md">No saved plans yet</p>
              <p className="text-body-md">Tap the bookmark on any place in Explore to save it here.</p>
              <Button to="/explore" size="small">
                Explore places
              </Button>
            </div>
          )}

          <div className="plans-grid">
            {plans.map((plan) => (
              <SavedPlanCard key={plan.id} plan={plan} onUpdate={update} onRemove={remove} />
            ))}
          </div>

          <ProfileGroups />
        </section>

        <aside>
          <PrivacySettings
            privacy={profile.privacy}
            saving={saving}
            onChange={(privacy) => saveProfile({ privacy }, 'Privacy settings saved.')}
          />
        </aside>
      </div>
    </div>
  );
}

export default ProfilePage;
