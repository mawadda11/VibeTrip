import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import './BrandLogo.css';

/**
 * VibeTrip logo (compass mark + name). `light` is used on dark photos.
 */
function BrandLogo({ light = false, showTagline = true, onClick }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand--light' : ''}`} onClick={onClick}>
      <span className="brand__mark" aria-hidden="true">
        <Compass size={20} strokeWidth={2} />
      </span>
      <span className="brand__text">
        <span className="brand__name">VibeTrip</span>
        {showTagline && <span className="brand__tagline">Saudi Outings</span>}
      </span>
    </Link>
  );
}

export default BrandLogo;
