/**
 * A saved outing plan on the Profile page.
 * The user can add a planned date and a private note, open the map, or remove it.
 */
import { CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { getMapUrl } from '../../services/placesService';
import { PLAN_NOTE_MAX } from '../../utils/constants';
import { formatPlanDate, todayIsoDate } from '../../utils/format';
import { getPlaceInfo } from '../../utils/placeInfo';
import Button from '../common/Button';
import FormField from '../common/FormField';
import MoodBadge from '../common/MoodBadge';

function SavedPlanCard({ plan, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [plannedDate, setPlannedDate] = useState(plan.plannedDate || '');
  const [note, setNote] = useState(plan.note || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  /** Opens the form with the saved values (forgets changes from an earlier, cancelled edit). */
  function startEditing() {
    setPlannedDate(plan.plannedDate || '');
    setNote(plan.note || '');
    setEditing(true);
  }

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch {
      setError('Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    const ok = await run(() => onUpdate(plan.id, { plannedDate, note: note.trim() }));
    if (ok) setEditing(false);
  }

  // New dates must be today or later, but an older saved date must not block editing the note.
  const today = todayIsoDate();
  const minDate = plan.plannedDate && plan.plannedDate < today ? plan.plannedDate : today;
  const categoryLabel = getPlaceInfo(plan.category).label;

  return (
    <article className="plan-card card">
      <MoodBadge mood={plan.mood} extra={categoryLabel} />
      <h3 className="plan-card__name">
        {plan.name}
        {plan.localName && (
          <>
            {' · '}
            <span lang="ar" dir="rtl">
              {plan.localName}
            </span>
          </>
        )}
      </h3>
      <p className="plan-card__meta">
        <MapPin size={14} aria-hidden="true" />
        {[plan.address, plan.city].filter(Boolean).join(' · ')}
      </p>

      {!editing && (
        <>
          <p className="plan-card__meta">
            <CalendarDays size={14} aria-hidden="true" />
            {plan.plannedDate ? formatPlanDate(plan.plannedDate) : 'No date planned yet'}
          </p>
          {plan.note && <p className="plan-card__note">{plan.note}</p>}
        </>
      )}

      {editing && (
        <form className="form" onSubmit={handleSave} aria-label={`Edit plan for ${plan.name}`}>
          <FormField
            id={`date-${plan.id}`}
            type="date"
            label="Planned date"
            min={minDate}
            value={plannedDate}
            onChange={(event) => setPlannedDate(event.target.value)}
          />
          <FormField
            id={`note-${plan.id}`}
            as="textarea"
            label="Private note"
            maxLength={PLAN_NOTE_MAX}
            hint={`${note.length}/${PLAN_NOTE_MAX} characters`}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="plan-card__actions">
            <Button variant="ghost" size="small" onClick={() => setEditing(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" size="small" disabled={busy}>
              {busy ? 'Saving...' : 'Save plan'}
            </Button>
          </div>
        </form>
      )}

      {error && (
        <p className="form-field__error" role="alert">
          {error}
        </p>
      )}

      {!editing && (
        <div className="plan-card__actions">
          <a className="link-arrow" href={getMapUrl(plan)} target="_blank" rel="noreferrer">
            Open map <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only"> for {plan.name} (opens in a new tab)</span>
          </a>
          <span className="plan-card__buttons">
            <Button variant="secondary" size="small" onClick={startEditing} disabled={busy}>
              <Pencil size={14} aria-hidden="true" />
              {plan.plannedDate || plan.note ? 'Edit' : 'Add date & note'}
            </Button>
            <Button
              variant="danger"
              size="small"
              onClick={() => run(() => onRemove(plan.id))}
              disabled={busy}
              aria-label={`Remove ${plan.name} from saved plans`}
            >
              <Trash2 size={14} aria-hidden="true" />
              Remove
            </Button>
          </span>
        </div>
      )}
    </article>
  );
}

export default SavedPlanCard;
