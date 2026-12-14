/**
 * One of our licensed destination photos (data/photos.js) in several sizes.
 * The browser downloads only the size that fits the screen (srcSet + sizes).
 * @param {string} sizes how wide the photo is shown, e.g. "(max-width: 720px) 100vw, 360px"
 * @param {boolean} priority true for the main photo at the top of a page (loaded first)
 */
function ResponsivePhoto({ photo, sizes, priority = false, className }) {
  const url = (width) => `/images/photos/${photo.id}-${width}.webp`;

  return (
    <img
      src={url(800)}
      srcSet={photo.widths.map((width) => `${url(width)} ${width}w`).join(', ')}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
    />
  );
}

export default ResponsivePhoto;
