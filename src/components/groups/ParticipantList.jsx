/**
 * Participants of a group. Only display names are shown (no email, city or
 * other profile data). Members agreed to this when they requested to join.
 */
import { getInitials } from '../../utils/format';

function ParticipantList({ group, userId, spotsLeft }) {
  return (
    <section className="card details-card" aria-labelledby="participants-title">
      <div className="details-card__header">
        <h2 id="participants-title" className="text-title-lg">
          Participants (<span className="mono">{group.memberIds.length}</span> of{' '}
          <span className="mono">{group.maxParticipants}</span>)
        </h2>
        <span className={`badge ${spotsLeft > 0 ? 'badge--success' : 'badge--warning'}`}>
          {spotsLeft > 0 ? `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left` : 'Full'}
        </span>
      </div>
      <ul className="participant-list">
        {group.memberIds.map((memberId, index) => (
          <li key={memberId} className="participant">
            <span className="avatar avatar--small" aria-hidden="true">
              {getInitials(group.memberNames[index])}
            </span>
            <span className="participant__name">
              {group.memberNames[index]}
              {memberId === userId && <span className="participant__you"> (you)</span>}
            </span>
            {memberId === group.organizerId && <span className="participant__role">Organizer</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ParticipantList;
