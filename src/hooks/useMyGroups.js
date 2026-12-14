/**
 * Loads the signed-in user's group activity for the Profile page:
 * groups they created (with pending request counts), groups they joined,
 * and the join requests they sent (with each group's details).
 */
import { useEffect, useState } from 'react';
import {
  getGroup,
  getGroupsByOrganizer,
  getJoinedGroups,
  getMyRequests,
  getPendingRequestsForOrganizer,
} from '../services/groupService';
import { getErrorMessage } from '../utils/firebaseErrors';
import { useAuth } from './useAuth';

async function loadMyGroups(userId) {
  const [created, joined, myRequests, pendingForMe] = await Promise.all([
    getGroupsByOrganizer(userId),
    getJoinedGroups(userId),
    getMyRequests(userId),
    getPendingRequestsForOrganizer(userId),
  ]);

  // Count pending requests per group I organize.
  const pendingCounts = {};
  pendingForMe.forEach((request) => {
    pendingCounts[request.groupId] = (pendingCounts[request.groupId] || 0) + 1;
  });

  // Attach group details to each request (the group may have been deleted).
  const groups = await Promise.all(myRequests.map((request) => getGroup(request.groupId)));
  const requests = myRequests
    .map((request, index) => ({ ...request, group: groups[index] }))
    .filter((request) => request.group)
    .sort((a, b) => a.group.dateTime - b.group.dateTime);

  return { created, joined, requests, pendingCounts };
}

export function useMyGroups() {
  const { user } = useAuth();
  const [state, setState] = useState({ loaded: false, created: [], joined: [], requests: [], pendingCounts: {}, error: '' });

  useEffect(() => {
    let ignore = false;
    loadMyGroups(user.uid)
      .then((result) => {
        if (!ignore) setState({ loaded: true, ...result, error: '' });
      })
      .catch((error) => {
        if (!ignore) setState((current) => ({ ...current, loaded: true, error: getErrorMessage(error) }));
      });
    return () => {
      ignore = true;
    };
  }, [user.uid]);

  return state;
}
