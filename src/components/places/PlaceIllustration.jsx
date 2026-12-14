/**
 * Category illustration for places without a verified photo. It is clearly labelled as an
 * illustration, so nobody mistakes it for a picture of the real place.
 */
import { getCategoryVisual } from './categoryVisuals';
import { SCENES } from './illustrationScenes';

function PlaceIllustration({ place }) {
  const { label } = place.info;
  const { icon: Icon, scene } = getCategoryVisual(label);
  // Mirror about half of the drawings so neighbouring cards of one category look less repetitive.
  const mirrored = place.name.length % 2 === 1;

  return (
    <div className={`place-image place-image--generic place-image--${place.mood}`} data-scene={scene}>
      <svg
        className={`place-image__scene ${mirrored ? 'place-image__scene--mirrored' : ''}`}
        viewBox="0 0 400 200"
        preserveAspectRatio="xMidYMax slice"
        fill="currentColor"
        aria-hidden="true"
      >
        {SCENES[scene]}
      </svg>
      <span className="place-image__icon">
        <Icon size={30} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="place-image__note">{label} illustration · not a photo</span>
    </div>
  );
}

export default PlaceIllustration;
