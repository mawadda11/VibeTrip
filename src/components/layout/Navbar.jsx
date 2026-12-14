/**
 * Top navigation bar (auth-aware).
 * Guests see Log in / Get Started; signed-in users see their name and Log out.
 * On small screens the links collapse behind a menu button.
 */
import { LogOut, Menu, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/format';
import BrandLogo from '../common/BrandLogo';
import './Navbar.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/groups', label: 'Groups' },
];

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);
  const links = user ? [...LINKS, { to: '/profile', label: 'Profile' }] : LINKS;

  /** Escape closes the mobile menu and returns focus to its button. */
  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !menuOpen) return;
    closeMenu();
    toggleRef.current?.focus();
  }

  async function handleLogout() {
    closeMenu();
    // Leave the protected page first; otherwise its guard would send us to /login.
    navigate('/', { replace: true });
    await logout();
  }

  return (
    <header className="navbar">
      <nav className="container navbar__inner" aria-label="Main navigation" onKeyDown={handleKeyDown}>
        <BrandLogo onClick={closeMenu} />

        <button
          ref={toggleRef}
          type="button"
          className="navbar__toggle icon-btn"
          aria-expanded={menuOpen}
          aria-controls="navbar-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>

        <div id="navbar-menu" className={`navbar__menu ${menuOpen ? 'navbar__menu--open' : ''}`}>
          <ul className="navbar__links">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className="navbar__link" onClick={closeMenu}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="navbar__actions">
            {user ? (
              <>
                <Link to="/profile" className="navbar__user" onClick={closeMenu}>
                  <span className="avatar avatar--small" aria-hidden="true">
                    {getInitials(user.displayName)}
                  </span>
                  <span className="navbar__user-name">{user.displayName || 'My profile'}</span>
                </Link>
                <button type="button" className="btn btn--ghost btn--small navbar__logout" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--small navbar__login" onClick={closeMenu}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn--primary btn--small" onClick={closeMenu}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
