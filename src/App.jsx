/**
 * Application routes.
 * - Public pages: Home, Photo credits, 404
 * - Guest-only pages: Login, Register (full-screen split layout; signed-in users are redirected)
 * - Protected pages: Explore, Groups, Profile... (unauthenticated users go to /login)
 *
 * Home is part of the main bundle because most visits start there. Every other page is a
 * separate file, downloaded the first time it is opened (React.lazy), so the app starts faster.
 */
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PageLoader from './components/common/PageLoader';
import Layout from './components/layout/Layout';
import RouteEffects from './components/layout/RouteEffects';
import GuestRoute from './components/routing/GuestRoute';
import ProtectedRoute from './components/routing/ProtectedRoute';
import HomePage from './pages/HomePage';

const CreateGroupPage = lazy(() => import('./pages/CreateGroupPage'));
const CreditsPage = lazy(() => import('./pages/CreditsPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const GroupDetailsPage = lazy(() => import('./pages/GroupDetailsPage'));
const GroupsPage = lazy(() => import('./pages/GroupsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

function App() {
  return (
    // Pages inside <Layout> have their own <Suspense>, so the navbar stays visible while loading.
    <Suspense fallback={<PageLoader />}>
      <RouteEffects />
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="credits" element={<CreditsPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="explore" element={<ExplorePage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="groups/new" element={<CreateGroupPage />} />
            <Route path="groups/:groupId" element={<GroupDetailsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
