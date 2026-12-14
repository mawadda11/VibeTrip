/**
 * Featured destination with a licensed photo of that exact place and live weather.
 */
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PHOTOS } from '../../data/photos';
import { useCityWeather } from '../../hooks/useCityWeather';
import MoodBadge from '../common/MoodBadge';
import PhotoCredit from '../common/PhotoCredit';
import ResponsivePhoto from '../common/ResponsivePhoto';

function DestinationCard({ destination }) {
  const photo = PHOTOS[destination.photoId];
  const { weather } = useCityWeather(destination.city);

  return (
    <article className="destination-card">
      <div className="destination-card__image">
        <ResponsivePhoto photo={photo} sizes="(max-width: 720px) 100vw, 380px" />
        <PhotoCredit photo={photo} className="destination-card__credit" />
      </div>
      <div className="destination-card__body">
        <div className="destination-card__meta">
          <MoodBadge mood={destination.mood} />
          {/* Live temperature only - nothing is shown until real data arrives. */}
          {weather && (
            <span className="text-mono" title={`Live weather: ${weather.description}`}>
              {weather.temperature}°C {weather.main}
            </span>
          )}
        </div>
        <h3 className="text-title-lg">
          {destination.title} · <span lang="ar">{destination.titleAr}</span>
        </h3>
        <p className="text-body-md text-muted">{destination.description}</p>
        <Link
          to={`/explore?city=${destination.city}&mood=${destination.mood}`}
          className="link-arrow"
        >
          See {destination.city} outings
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default DestinationCard;
