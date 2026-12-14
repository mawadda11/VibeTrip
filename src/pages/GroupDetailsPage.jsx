/**
 * Group Details (designs/group-details.png).
 * Shows the outing, its public meeting place and participants. What the user can
 * do depends on their role:
 *  - organizer: edit / cancel the group, accept or decline join requests
 *  - participant: sees their membership
 *  - visitor: requests to join (once), sees and can withdraw a pending request
 * Every action is also protected by firestore.rules, not only hidden in the UI.
 */
import { ArrowLeft, CalendarDays, ExternalLink, MapPin, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import MoodBadge from '../components/common/MoodBadge';
import GroupForm from '../components/groups/GroupForm';
import GroupStatusBadge from '../components/groups/GroupStatusBadge';
import JoinRequestList from '../components/groups/JoinRequestList';
import MembershipPanel from '../components/groups/MembershipPanel';
import ParticipantList from '../components/groups/ParticipantList';
import { useAuth } from '../hooks/useAuth';
import {
  acceptRequest,
  cancelGroup,
  declineRequest,
  getGroup,
  getMyRequest,
  getRequestsForGroup,
  requestToJoin,
  updateGroup,
  withdrawRequest,
} from '../services/groupService';
import { getMapUrl } from '../services/placesService';
import { getOrCreateUserProfile } from '../services/userService';
import { getErrorMessage } from '../utils/firebaseErrors';
import { formatGroupDate, getGroupStatus, getSpotsLeft, toSaudiInputs } from '../utils/groupUtils';
import { getPlaceInfo } from '../utils/placeInfo';
import './GroupDetailsPage.css';

/** Loads the group plus what this user may see: their own request, or (organizer) all requests. */
async function loadGroupData(groupId, userId) {
  const group = await getGroup(groupId);
  if (!group) return { group: null, myRequest: null, requests: [] };
  if (group.organizerId === userId) {
    return { group, myRequest: null, requests: await getRequestsForGroup(groupId, userId) };
  }
  return { group, myRequest: await getMyRequest(groupId, userId), requests: [] };
}

/** Converts a stored group into the values of the edit form. */
function toFormValues(group) {
  const { date, time } = toSaudiInputs(group.dateTime);
  return {
    title: group.title,
    description: group.description,
    mood: group.mood,
    city: group.city,
    date,
    time,
    maxParticipants: String(group.maxParticipants),
    meetingPlace: group.meetingPlace,
  };
}

function GroupDetailsPage() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const location = useLocation();

  // "version" changes after every action so the data is loaded again from Firestore.
  const [version, setVersion] = useState(0);
  const loadKey = `${groupId}|${version}`;
  const [data, setData] = useState({ key: '', group: null, myRequest: null, requests: [], error: '' });
  const [busy, setBusy] = useState(false);
  const [busyRequestId, setBusyRequestId] = useState('');
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState({ type: location.state?.message ? 'success' : '', text: location.state?.message || '' });

  useEffect(() => {
    let ignore = false;
    loadGroupData(groupId, user.uid)
      .then((result) => {
        if (!ignore) setData({ key: loadKey, ...result, error: '' });
      })
      .catch((error) => {
        if (!ignore) setData({ key: loadKey, group: null, myRequest: null, requests: [], error: getErrorMessage(error) });
      });
    return () => {
      ignore = true;
    };
  }, [groupId, user.uid, loadKey]);

  /** Runs an action, shows its result and reloads the data. */
  async function runAction(action, successText) {
    setMessage({ type: '', text: '' });
    try {
      await action();
      setMessage({ type: 'success', text: successText });
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
      return false;
    } finally {
      setVersion((count) => count + 1);
    }
  }

  const group = data.group?.id === groupId ? data.group : null;
  const firstLoad = !group && data.key !== loadKey;

  if (firstLoad) return <Loader message="Loading group..." />;

  if (!group) {
    return (
      <div className="container">
        <Link to="/groups" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Groups
        </Link>
        <Alert type="error">{data.error || 'This group does not exist or was deleted.'}</Alert>
      </div>
    );
  }

  const status = getGroupStatus(group);
  const spotsLeft = getSpotsLeft(group);
  const isOrganizer = group.organizerId === user.uid;
  const isMember = group.memberIds.includes(user.uid);
  const role = isOrganizer ? 'organizer' : isMember ? 'member' : 'visitor';
  const place = group.meetingPlace;

  async function handleRequest() {
    setBusy(true);
    await runAction(async () => {
      const profile = await getOrCreateUserProfile(user);
      await requestToJoin(group, user, profile);
    }, 'Request sent! The organizer will review it.');
    setBusy(false);
  }

  async function handleWithdraw() {
    setBusy(true);
    await runAction(() => withdrawRequest(group.id, user.uid), 'Your request was withdrawn.');
    setBusy(false);
  }

  async function handleAnswer(userId, accept) {
    setBusyRequestId(userId);
    await runAction(
      () => (accept ? acceptRequest(group.id, userId) : declineRequest(group.id, userId)),
      accept ? 'Request accepted. They are now a participant.' : 'Request declined.'
    );
    setBusyRequestId('');
  }

  async function handleSave(values) {
    setBusy(true);
    const saved = await runAction(() => updateGroup(group.id, values), 'Group updated.');
    if (saved) setEditing(false);
    setBusy(false);
  }

  async function handleCancelGroup() {
    setBusy(true);
    await runAction(() => cancelGroup(group.id), 'The outing was cancelled.');
    setBusy(false);
  }

  return (
    <div className="container group-details">
      <Link to="/groups" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Groups
      </Link>

      <Alert type={message.type || 'info'}>{message.text}</Alert>

      <div className="group-details__layout">
        <div className="group-details__main">
          {editing && group.status === 'active' ? (
            <section className="card details-card" aria-labelledby="edit-title">
              <h1 id="edit-title" className="text-headline-md">
                Edit group
              </h1>
              <GroupForm
                initialValues={toFormValues(group)}
                memberCount={group.memberIds.length}
                submitting={busy}
                submitLabel="Save changes"
                onSubmit={handleSave}
                onCancel={() => setEditing(false)}
              />
            </section>
          ) : (
            <section className="card details-card group-summary" aria-labelledby="group-title">
              <div className="group-summary__top">
                <div className="chip-group">
                  <MoodBadge mood={group.mood} />
                  <GroupStatusBadge status={status} />
                </div>
                <span className="mono group-summary__count">
                  {group.memberIds.length} / {group.maxParticipants} participants · {spotsLeft}{' '}
                  {spotsLeft === 1 ? 'spot' : 'spots'} left
                </span>
              </div>
              <h1 id="group-title" className="text-headline-lg group-summary__title">
                {group.title}
              </h1>
              <p className="group-summary__description">{group.description}</p>

              <div className="group-summary__facts">
                <div className="fact">
                  <span className="fact__icon" aria-hidden="true">
                    <CalendarDays size={18} />
                  </span>
                  <div>
                    <p className="fact__label">Date & time (Saudi time)</p>
                    <p className="fact__value mono">{formatGroupDate(group.dateTime, { withYear: true })}</p>
                  </div>
                </div>
                <div className="fact">
                  <span className="fact__icon" aria-hidden="true">
                    <MapPin size={18} />
                  </span>
                  <div className="fact__body">
                    <p className="fact__label">Public meeting place</p>
                    <p className="fact__value">{place.name}</p>
                    <p className="fact__meta">
                      {getPlaceInfo(place.category).label}
                      {place.address && ` · ${place.address}`} · {group.city}
                    </p>
                    <a href={getMapUrl(place)} target="_blank" rel="noreferrer" className="link-arrow fact__link">
                      Open map
                      <ExternalLink size={13} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </div>
              <p className="group-summary__disclaimer">
                Meeting places come from OpenStreetMap data. Check opening hours and access before you go.
              </p>
            </section>
          )}

          <ParticipantList group={group} userId={user.uid} spotsLeft={spotsLeft} />

          {isOrganizer && (
            <JoinRequestList
              requests={data.requests}
              canAnswer={status === 'open' || status === 'full'}
              spotsLeft={spotsLeft}
              busyId={busyRequestId}
              onAccept={(userId) => handleAnswer(userId, true)}
              onDecline={(userId) => handleAnswer(userId, false)}
            />
          )}
        </div>

        <aside className="group-details__aside">
          <MembershipPanel
            role={role}
            status={status}
            myRequest={data.myRequest}
            busy={busy}
            onRequest={handleRequest}
            onWithdraw={handleWithdraw}
            onEdit={() => setEditing(true)}
            onCancelGroup={handleCancelGroup}
          />
          <section className="card details-card" aria-labelledby="organizer-title">
            <h2 id="organizer-title" className="text-title-md">
              Organizer
            </h2>
            <div className="organizer">
              <span className="avatar avatar--medium" aria-hidden="true">
                <UserRound size={20} />
              </span>
              <div>
                <p className="organizer__name">{group.organizerName}</p>
                <p className="organizer__meta">Approves every join request</p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default GroupDetailsPage;
