/**
 * One suggested place: image, mood + category, save button, name (English + Arabic),
 * address and ESTIMATED details (cost, time, indoor/outdoor), distance and map link.
 */
import { Bookmark, BookmarkCheck, Clock, ExternalLink, House, MapPin, Sun, Wallet } from 'lucide-react';
import { getMapUrl } from '../../services/placesService';
import { formatHours, getCostLabel } from '../../utils/placeInfo';
import MoodBadge from '../common/MoodBadge';
import PlaceImage from './PlaceImage';
import './PlaceCard.css';

function PlaceCard({ place, photo, saved, saving, onToggleSave }) {
  const { info } = place;

  return (
    <article
      className="place-card"
      // data-* attributes describe the card for automated tests (not shown to users)
      data-mood={place.mood}
      data-group={info.group}
      data-cost={info.cost}
      data-hours={info.hours}
      data-indoor={info.indoor}
    >
      <div className="place-card__media">
        <PlaceImage place={place} photo={photo} />
        <span className="place-card__badge">
          <MoodBadge mood={place.mood} extra={info.label} />
        </span>
        <button
          type="button"
          className={`place-card__save ${saved ? 'place-card__save--saved' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${place.name} from saved plans` : `Save ${place.name} to my plans`}
          disabled={saving}
          onClick={() => onToggleSave(place)}
        >
          {saved ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
        </button>
      </div>

      <div className="place-card__body">
        <h3 className="place-card__name">
          {place.name}
          {place.localName && (
            <>
              {' · '}
              <span lang="ar" dir="rtl">
                {place.localName}
              </span>
            </>
          )}
        </h3>
        {place.address && (
          <p className="place-card__address">
            <MapPin size={14} aria-hidden="true" />
            {place.address}
          </p>
        )}

        <ul className="place-card__facts" aria-label="Estimated details">
          <li>
            {info.indoor ? <House size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            {info.indoor ? 'Indoor' : 'Outdoor'}
          </li>
          <li title="Estimated cost per person">
            <Wallet size={14} aria-hidden="true" />
            Est. {getCostLabel(info.cost)}
          </li>
          <li title="Estimated visit length">
            <Clock size={14} aria-hidden="true" />
            Est. {formatHours(info.hours)}
          </li>
        </ul>
      </div>

      <footer className="place-card__footer">
        {place.distanceKm !== null && (
          <span className="mono">{place.distanceKm.toFixed(1)} km from centre</span>
        )}
        <a className="link-arrow" href={getMapUrl(place)} target="_blank" rel="noreferrer">
          Open map
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only"> for {place.name} (opens OpenStreetMap in a new tab)</span>
        </a>
      </footer>
    </article>
  );
}

export default PlaceCard;
