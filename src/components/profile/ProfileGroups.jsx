/**
 * Profile sections for groups (designs/profile.png): groups I created,
 * groups I joined and my join requests - all real Firestore data.
 */
import { CalendarDays, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyGroups } from '../../hooks/useMyGroups';
import { formatGroupDate, getGroupStatus } from '../../utils/groupUtils';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Loader from '../common/Loader';
import MoodBadge from '../common/MoodBadge';
import GroupStatusBadge from '../groups/GroupStatusBadge';
import RequestStatusBadge from '../groups/RequestStatusBadge';

/** One compact row linking to a group. */
function GroupRow({ group, badge }) {
  return (
    <li>
      <Link to={`/groups/${group.id}`} className="group-row">
        <span className="group-row__info">
          <span className="group-row__title">{group.title}</span>
          <span className="group-row__meta">
            <CalendarDays size={13} aria-hidden="true" />
            <span className="mono">{formatGroupDate(group.dateTime)}</span> · {group.city}
          </span>
        </span>
        {badge}
      </Link>
    </li>
  );
}

function ProfileGroups() {
  const { loaded, created, joined, requests, pendingCounts, error } = useMyGroups();

  if (!loaded) return <Loader message="Loading your groups..." />;

  return (
    <>
      <Alert type="error">{error && `Could not load your groups. ${error}`}</Alert>

      <section className="profile-groups" aria-labelledby="created-title">
        <div className="section-header">
          <h2 id="created-title" className="text-headline-md">
            Created groups (<span className="mono">{created.length}</span>)
          </h2>
          <Link to="/groups/new" className="link-arrow">
            Create group →
          </Link>
        </div>
        {created.length === 0 ? (
          <div className="empty-state">
            <Users size={32} aria-hidden="true" />
            <p className="text-body-md">You haven't created any groups yet.</p>
          </div>
        ) : (
          <ul className="created-list">
            {created.map((group) => (
              <li key={group.id} className="card created-card" data-group-id={group.id}>
                <div className="created-card__info">
                  <div className="chip-group">
                    <MoodBadge mood={group.mood} />
                    <GroupStatusBadge status={getGroupStatus(group)} />
                    {pendingCounts[group.id] > 0 && (
                      <span className="mono created-card__pending">
                        {pendingCounts[group.id]} pending {pendingCounts[group.id] === 1 ? 'request' : 'requests'}
                      </span>
                    )}
                  </div>
                  <p className="created-card__title">{group.title}</p>
                  <p className="group-row__meta">
                    <span className="mono">{formatGroupDate(group.dateTime)}</span> · {group.meetingPlace.name},{' '}
                    {group.city}
                  </p>
                </div>
                <Button to={`/groups/${group.id}`} size="small" aria-label={`Manage group: ${group.title}`}>
                  Manage Group
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="profile-groups__columns">
        <section className="card profile-groups__card" aria-labelledby="joined-title">
          <h2 id="joined-title" className="text-title-lg">
            Joined groups (<span className="mono">{joined.length}</span>)
          </h2>
          {joined.length === 0 ? (
            <p className="profile-groups__empty">
              No joined groups yet. <Link to="/groups">Browse groups</Link>
            </p>
          ) : (
            <ul className="group-rows">
              {joined.map((group) => (
                <GroupRow key={group.id} group={group} badge={<GroupStatusBadge status={getGroupStatus(group)} />} />
              ))}
            </ul>
          )}
        </section>

        <section className="card profile-groups__card" aria-labelledby="requests-title">
          <h2 id="requests-title" className="text-title-lg">
            My join requests (<span className="mono">{requests.length}</span>)
          </h2>
          {requests.length === 0 ? (
            <p className="profile-groups__empty">You haven't sent any join requests.</p>
          ) : (
            <ul className="group-rows">
              {requests.map((request) => (
                <GroupRow
                  key={request.id}
                  group={request.group}
                  badge={<RequestStatusBadge status={request.status} />}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default ProfileGroups;
