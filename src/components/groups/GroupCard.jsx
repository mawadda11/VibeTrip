/**
 * Card for one group on the Groups page (designs/groups.png): mood, spots left,
 * title, description, date, meeting place, organizer, status and a link to details.
 */
import { CalendarDays, MapPin, UserRound } from 'lucide-react';
import { formatGroupDate, getGroupStatus, getSpotsLeft } from '../../utils/groupUtils';
import Button from '../common/Button';
import MoodBadge from '../common/MoodBadge';
import GroupStatusBadge from './GroupStatusBadge';
import './GroupCard.css';

/** Text for the card's button, based on the user's relationship with the group. */
function getActionLabel(group, status, userId) {
  if (group.organizerId === userId) return 'Manage group';
  if (group.memberIds.includes(userId)) return 'View group';
  if (status === 'open') return 'View & request to join';
  return 'View details';
}

function GroupCard({ group, userId }) {
  const status = getGroupStatus(group);
  const spotsLeft = getSpotsLeft(group);

  return (
    <article className="card group-card" data-group-id={group.id} data-status={status}>
      <div className="group-card__top">
        <MoodBadge mood={group.mood} />
        <span className="mono group-card__spots">
          {group.memberIds.length}/{group.maxParticipants} · {spotsLeft} {spotsLeft === 1 ? 'spot' : 'spots'} left
        </span>
      </div>

      <h2 className="group-card__title">{group.title}</h2>
      <p className="group-card__description">{group.description}</p>

      <ul className="group-card__meta">
        <li>
          <CalendarDays size={15} aria-hidden="true" />
          <span className="mono">{formatGroupDate(group.dateTime)}</span>
        </li>
        <li>
          <MapPin size={15} aria-hidden="true" />
          <span>
            {group.meetingPlace.name} · {group.city}
          </span>
        </li>
        <li>
          <UserRound size={15} aria-hidden="true" />
          <span>Organized by {group.organizerName}</span>
        </li>
      </ul>

      <div className="group-card__footer">
        <GroupStatusBadge status={status} />
        <Button to={`/groups/${group.id}`} size="small" aria-label={`${getActionLabel(group, status, userId)}: ${group.title}`}>
          {getActionLabel(group, status, userId)}
        </Button>
      </div>
    </article>
  );
}

export default GroupCard;
