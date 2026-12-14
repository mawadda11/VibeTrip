/**
 * Split layout for Log in / Sign up: Saudi photo on the left (large screens),
 * the form on the right. Matches designs/login-and-register.png.
 */
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PHOTOS } from '../../data/photos';
import BrandLogo from '../common/BrandLogo';
import PhotoCredit from '../common/PhotoCredit';
import ResponsivePhoto from '../common/ResponsivePhoto';
import './AuthLayout.css';

const photo = PHOTOS['jeddah-al-balad'];

function AuthLayout({ title, subtitle, photoText, children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-layout__photo">
        <ResponsivePhoto photo={photo} sizes="(max-width: 960px) 100vw, 1200px" priority />
        <div className="auth-layout__overlay" aria-hidden="true" />
        <div className="auth-layout__photo-top">
          <BrandLogo light showTagline={false} />
        </div>
        <div className="auth-layout__photo-text">
          <p className="auth-layout__place">
            Al-Balad · <span lang="ar">البلد</span>, Jeddah
          </p>
          <p className="auth-layout__slogan text-headline-lg">Your mood. Your city. Your next adventure.</p>
          <p>{photoText}</p>
          <PhotoCredit photo={photo} />
        </div>
      </aside>

      <main id="main-content" className="auth-layout__main" tabIndex={-1}>
        <div className="auth-layout__content">
          <Link to="/" className="link-arrow">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
          <div>
            <h1 className="text-headline-lg">{title}</h1>
            <p className="auth-layout__subtitle">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
