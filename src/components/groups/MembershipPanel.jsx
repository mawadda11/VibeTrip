/**
 * Side panel on Group Details that changes with the user's relationship with
 * the group (designs/group-details.png):
 *  - organizer: edit / cancel the group (never "join")
 *  - participant: shows membership status
 *  - requester: shows request status (pending requests can be withdrawn)
 *  - visitor: "Request to Join" when the group is open
 */
import { CalendarX, Pencil, UserPlus } from 'lucide-react';
import { useState } from 'react';
import Button from '../common/Button';
import RequestStatusBadge from './RequestStatusBadge';

const CLOSED_MESSAGES = {
  full: 'This group is full, so new requests cannot be sent.',
  past: 'This outing has already taken place.',
  cancelled: 'The organizer cancelled this outing.',
};

function MembershipPanel({ role, status, myRequest, busy, onRequest, onWithdraw, onEdit, onCancelGroup }) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const isActive = status === 'open' || status === 'full';

  if (role === 'organizer') {
    return (
      <section className="card details-card membership-panel" aria-labelledby="membership-title">
        <h2 id="membership-title" className="text-title-md">You organize this outing</h2>
        <p className="membership-panel__text">
          Review join requests below. Only you can accept or decline them.
        </p>
        {isActive && !confirmCancel && (
          <div className="membership-panel__actions">
            <Button variant="secondary" block onClick={onEdit} disabled={busy}>
              <Pencil size={16} aria-hidden="true" />
              Edit group
            </Button>
            <Button variant="danger" block onClick={() => setConfirmCancel(true)} disabled={busy}>
              <CalendarX size={16} aria-hidden="true" />
              Cancel group
            </Button>
          </div>
        )}
        {isActive && confirmCancel && (
          <div className="membership-panel__confirm" role="group" aria-label="Confirm cancellation">
            <p className="membership-panel__text">
              Cancel this outing for everyone? This cannot be undone.
            </p>
            <div className="membership-panel__actions">
              <Button variant="danger" block onClick={onCancelGroup} disabled={busy}>
                {busy ? 'Cancelling...' : 'Yes, cancel outing'}
              </Button>
              <Button variant="ghost" block onClick={() => setConfirmCancel(false)} disabled={busy}>
                Keep group
              </Button>
            </div>
          </div>
        )}
        {!isActive && <p className="membership-panel__text">{CLOSED_MESSAGES[status]}</p>}
      </section>
    );
  }

  if (role === 'member') {
    return (
      <section className="card details-card membership-panel" aria-labelledby="membership-title">
        <h2 id="membership-title" className="text-title-md">You're a participant</h2>
        <RequestStatusBadge status="accepted" />
        <p className="membership-panel__text">
          {status === 'cancelled'
            ? CLOSED_MESSAGES.cancelled
            : 'See you at the public meeting place. Check the date and time above.'}
        </p>
      </section>
    );
  }

  if (myRequest) {
    return (
      <section className="card details-card membership-panel" aria-labelledby="membership-title">
        <h2 id="membership-title" className="text-title-md">Your join request</h2>
        <RequestStatusBadge status={myRequest.status} />
        {myRequest.status === 'pending' && (
          <>
            <p className="membership-panel__text">
              The organizer will review your request. Check back here or on your Profile.
            </p>
            {isActive && (
              <Button variant="secondary" block onClick={onWithdraw} disabled={busy}>
                {busy ? 'Withdrawing...' : 'Withdraw request'}
              </Button>
            )}
          </>
        )}
        {myRequest.status === 'declined' && (
          <p className="membership-panel__text">The organizer declined your request for this outing.</p>
        )}
      </section>
    );
  }

  return (
    <section className="card details-card membership-panel" aria-labelledby="membership-title">
      <h2 id="membership-title" className="text-title-md">
        {status === 'open' ? 'Ready to join this outing?' : 'Joining is closed'}
      </h2>
      {status === 'open' ? (
        <>
          <p className="membership-panel__text">
            Send a join request to the organizer. You can follow its status here and on your Profile.
          </p>
          <p className="membership-panel__note">
            The organizer sees your display name (plus your city and favourite moods only if you turned
            them on in your privacy settings). If accepted, your display name appears in the participant list.
          </p>
          <Button block onClick={onRequest} disabled={busy}>
            <UserPlus size={16} aria-hidden="true" />
            {busy ? 'Sending...' : 'Request to Join'}
          </Button>
        </>
      ) : (
        <p className="membership-panel__text">{CLOSED_MESSAGES[status]}</p>
      )}
    </section>
  );
}

export default MembershipPanel;
