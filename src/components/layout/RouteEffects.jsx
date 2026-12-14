/**
 * Things a normal website does on every page change, which a single-page app must do itself:
 * - sets the browser tab title (also announced by screen readers),
 * - scrolls to the top when a new page opens (Back/Forward keep the browser's behaviour),
 * - moves keyboard focus to the new page's content.
 * Renders nothing.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getPageTitle } from '../../utils/pageTitles';

function RouteEffects() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    document.title = getPageTitle(pathname);
    if (previousPath.current === pathname) return; // first load, or only the filters in the URL changed
    previousPath.current = pathname;

    if (navigationType !== 'POP') window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return null;
}

export default RouteEffects;
