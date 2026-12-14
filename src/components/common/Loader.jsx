import './Loader.css';

/** Spinner with an optional message, used for loading states. */
function Loader({ message = 'Loading...' }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader__spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export default Loader;
