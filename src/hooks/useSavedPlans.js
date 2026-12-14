/**
 * Loads the signed-in user's saved outing plans and offers actions to
 * save, update and remove them. Used by the Explore and Profile pages.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { deletePlan, getUserPlans, savePlan, updatePlan } from '../services/plansService';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { useAuth } from './useAuth';

export function useSavedPlans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    let ignore = false; // avoids updating state after the page is left

    getUserPlans(user.uid)
      .then((result) => {
        if (!ignore) setPlans(result);
      })
      .catch((loadError) => {
        if (!ignore) setError(getFirebaseErrorMessage(loadError));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [user]);

  // Set of saved place ids, for quick "is this saved?" checks.
  const savedPlaceIds = useMemo(() => new Set(plans.map((plan) => plan.placeId)), [plans]);

  const save = useCallback(
    async (place, city) => {
      const plan = await savePlan(user.uid, place, city);
      setPlans((current) => [plan, ...current]);
    },
    [user]
  );

  const remove = useCallback(async (planId) => {
    await deletePlan(planId);
    setPlans((current) => current.filter((plan) => plan.id !== planId));
  }, []);

  const removeByPlaceId = useCallback(
    async (placeId) => {
      const plan = plans.find((item) => item.placeId === placeId);
      if (plan) await remove(plan.id);
    },
    [plans, remove]
  );

  const update = useCallback(async (planId, changes) => {
    await updatePlan(planId, changes);
    setPlans((current) => current.map((plan) => (plan.id === planId ? { ...plan, ...changes } : plan)));
  }, []);

  return { plans, loading, error, savedPlaceIds, save, remove, removeByPlaceId, update };
}
