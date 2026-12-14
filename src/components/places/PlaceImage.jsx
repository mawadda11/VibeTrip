/**
 * Image area of a place card (always the same size, so cards line up).
 * - Verified photo of this exact place (see services/photoService.js): shown with its credit.
 * - Otherwise, or if the photo fails to load: a labelled illustration for its category.
 */
import { useState } from 'react';
import PhotoCredit from '../common/PhotoCredit';
import PlaceIllustration from './PlaceIllustration';

function PlaceImage({ place, photo }) {
  const [failedUrl, setFailedUrl] = useState('');

  if (!photo || photo.url === failedUrl) return <PlaceIllustration place={place} />;

  return (
    <div className="place-image">
      <img
        src={photo.url}
        alt={`Photo of ${place.name}`}
        width="500"
        height="250"
        loading="lazy"
        onError={() => setFailedUrl(photo.url)}
      />
      <PhotoCredit photo={photo} className="place-image__credit" />
    </div>
  );
}

export default PlaceImage;
