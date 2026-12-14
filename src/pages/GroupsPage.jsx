/**
 * Groups: browse real outing groups from Firestore (designs/groups.png).
 * Search by title/description and filter by mood, city, date and availability.
 * Cancelled groups are not listed; past outings are available through the date filter.
 */
import { Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import PageHeader from '../components/common/PageHeader';
import GroupCard from '../components/groups/GroupCard';
import GroupFilters from '../components/groups/GroupFilters';
import { useAuth } from '../hooks/useAuth';
import { getActiveGroups } from '../services/groupService';
import { DEFAULT_GROUP_FILTERS, MAX_GROUP_SIZE } from '../utils/constants';
import { getErrorMessage } from '../utils/firebaseErrors';
import { filterGroups } from '../utils/groupUtils';
import './GroupsPage.css';

function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState(null); // null = still loading
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState(DEFAULT_GROUP_FILTERS);

  useEffect(() => {
    let ignore = false;
    getActiveGroups()
      .then((result) => {
        if (!ignore) {
          setGroups(result);
          setError('');
        }
      })
      .catch((loadError) => {
        if (!ignore) setError(getErrorMessage(loadError));
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  // Filtering happens in the browser - no extra database reads.
  const visibleGroups = groups ? filterGroups(groups, filters) : [];

  return (
    <div className="container">
      <PageHeader
        title="Social outing groups"
        subtitle={`Join small, welcoming groups (up to ${MAX_GROUP_SIZE} people) meeting in public places across Saudi Arabia.`}
      >
        <Button to="/groups/new" variant="primary">
          <Plus size={16} aria-hidden="true" />
          Create Group
        </Button>
      </PageHeader>

      <GroupFilters filters={filters} onChange={setFilters} resultCount={visibleGroups.length} />

      {error && (
        <Alert type="error">
          Could not load groups. {error}{' '}
          <Button variant="secondary" size="small" onClick={() => setAttempt((count) => count + 1)}>
            Try again
          </Button>
        </Alert>
      )}

      <section className="groups-results" aria-label="Groups" aria-busy={groups === null && !error}>
        {groups === null && !error && <Loader message="Loading groups..." />}

        {groups !== null && visibleGroups.length === 0 && (
          <div className="empty-state">
            <Users size={32} aria-hidden="true" />
            <p className="text-title-md">
              {groups.length === 0 ? 'No groups yet' : 'No groups match your filters'}
            </p>
            <p className="text-body-md">
              {groups.length === 0
                ? 'Be the first to start an outing group in your city.'
                : 'Try a different mood, city, date or availability.'}
            </p>
            {groups.length === 0 || filters === DEFAULT_GROUP_FILTERS ? (
              <Button to="/groups/new" size="small">
                Create a group
              </Button>
            ) : (
              <Button size="small" variant="secondary" onClick={() => setFilters(DEFAULT_GROUP_FILTERS)}>
                Clear filters
              </Button>
            )}
          </div>
        )}

        <div className="groups-grid">
          {visibleGroups.map((group) => (
            <GroupCard key={group.id} group={group} userId={user.uid} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default GroupsPage;
