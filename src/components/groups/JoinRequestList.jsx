/**
 * Organizer-only list of join requests with Accept / Decline buttons
 * (designs/group-details.png). Firestore rules also block everyone else.
 * Shows city and favourite moods only if the requester chose to share them.
 */
import { Check, X } from 'lucide-react';
import { formatGroupDate } from '../../utils/groupUtils';
import { getInitials } from '../../utils/format';
import Button from '../common/Button';
import MoodBadge from '../common/MoodBadge';
import RequestStatusBadge from './RequestStatusBadge';

function JoinRequestList({ requests, canAnswer, spotsLeft, busyId, onAccept, onDecline }) {
  const pending = requests.filter((request) => request.status === 'pending');
  const answered = requests.filter((request) => request.status !== 'pending');

  return (
    <section className="card details-card requests-card" aria-labelledby="requests-title">
      <div className="details-card__header">
        <div className="requests-card__title">
          <span className="badge badge--muted">Organizer only</span>
          <h2 id="requests-title" className="text-title-lg">
            Pending join requests (<span className="mono">{pending.length}</span>)
          </h2>
        </div>
        <p className="requests-card__hint">Accepting adds the person to the participant list.</p>
      </div>

      {pending.length === 0 && <p className="details-card__empty">No pending requests right now.</p>}
      {pending.length > 0 && canAnswer && spotsLeft === 0 && (
        <p className="details-card__empty">The group is full. Increase the maximum participants to accept more people.</p>
      )}

      <ul className="request-list">
        {[...pending, ...answered].map((request) => (
          <li key={request.id} className="request-item" data-request-user={request.userId}>
            <span className="avatar avatar--small" aria-hidden="true">
              {getInitials(request.displayName)}
            </span>
            <div className="request-item__info">
              <p className="request-item__name">{request.displayName}</p>
              <p className="request-item__meta">
                {request.createdAt ? `Requested ${formatGroupDate(request.createdAt)}` : 'Requested just now'}
                {request.city && ` · ${request.city}`}
              </p>
              {request.favoriteMoods.length > 0 && (
                <div className="chip-group" aria-label="Favourite moods">
                  {request.favoriteMoods.map((mood) => (
                    <MoodBadge key={mood} mood={mood} />
                  ))}
                </div>
              )}
            </div>
            {request.status === 'pending' && canAnswer ? (
              <div className="request-item__actions">
                <Button
                  variant="secondary"
                  size="small"
                  disabled={busyId === request.userId}
                  onClick={() => onDecline(request.userId)}
                  aria-label={`Decline ${request.displayName}`}
                >
                  <X size={14} aria-hidden="true" />
                  Decline
                </Button>
                <Button
                  size="small"
                  disabled={busyId === request.userId || spotsLeft === 0}
                  onClick={() => onAccept(request.userId)}
                  aria-label={`Accept ${request.displayName}`}
                >
                  <Check size={14} aria-hidden="true" />
                  Accept
                </Button>
              </div>
            ) : (
              <RequestStatusBadge status={request.status} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default JoinRequestList;
