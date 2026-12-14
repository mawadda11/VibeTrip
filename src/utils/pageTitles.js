/**
 * Browser tab title for each route.
 */
const TITLES = {
  '/': 'VibeTrip - Plan outings by mood',
  '/login': 'Log in - VibeTrip',
  '/register': 'Create account - VibeTrip',
  '/explore': 'Explore places - VibeTrip',
  '/groups': 'Outing groups - VibeTrip',
  '/groups/new': 'Create a group - VibeTrip',
  '/profile': 'My profile - VibeTrip',
  '/credits': 'Photo credits - VibeTrip',
};

export function getPageTitle(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname; // ignore a trailing slash
  if (TITLES[path]) return TITLES[path];
  if (path.startsWith('/groups/')) return 'Group details - VibeTrip';
  return 'Page not found - VibeTrip';
}
