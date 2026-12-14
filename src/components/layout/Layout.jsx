/**
 * Shared page layout: navbar on top, page content in the middle, footer at the bottom.
 * <Outlet /> renders the page that matches the current route. Pages are downloaded when they are
 * first opened (see App.jsx); <Suspense> shows a loading message meanwhile.
 */
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Alert from '../common/Alert';
import PageLoader from '../common/PageLoader';
import Footer from './Footer';
import Navbar from './Navbar';

function Layout() {
  const { isFirebaseConfigured } = useAuth();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="app-main" tabIndex={-1}>
        <div className="container">
          {!isFirebaseConfigured && (
            <Alert type="info">
              Firebase is not configured yet. Copy <code>.env.example</code> to <code>.env</code>,
              add your keys and restart the dev server to enable accounts.
            </Alert>
          )}
        </div>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
