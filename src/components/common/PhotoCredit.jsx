/**
 * Attribution line for a licensed photo (required by CC BY licences).
 * @param {{author:string, license:string, sourceUrl:string}} photo
 */
function PhotoCredit({ photo, className = '' }) {
  if (!photo) return null;
  return (
    <a
      className={`photo-credit ${className}`.trim()}
      href={photo.sourceUrl}
      target="_blank"
      rel="noreferrer"
    >
      Photo: {photo.author} · {photo.license}
      <span className="sr-only"> (opens Wikimedia Commons in a new tab)</span>
    </a>
  );
}

export default PhotoCredit;
