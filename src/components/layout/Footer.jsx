import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import './Footer.css';

// Computed once when the module loads (keeps the component render pure).
const CURRENT_YEAR = new Date().getFullYear();

/** Site footer with brand, links and photo credits. */
function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <BrandLogo showTagline={false} />
          <p>Your mood. Your city. Your next adventure.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer__links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/explore">Explore Places</Link>
            </li>
            <li>
              <Link to="/groups">Outing Groups</Link>
            </li>
            <li>
              <Link to="/profile">Profile</Link>
            </li>
            <li>
              <Link to="/credits">Photo credits</Link>
            </li>
          </ul>
        </nav>
        <p className="footer__copy">© {CURRENT_YEAR} VibeTrip · Saudi Arabia</p>
      </div>
    </footer>
  );
}

export default Footer;
