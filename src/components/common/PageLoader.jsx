import Loader from './Loader';

/** Loading message for a whole page. Its height keeps the footer from jumping up and down. */
function PageLoader({ message = 'Loading page...' }) {
  return (
    <div className="page-loader">
      <Loader message={message} />
    </div>
  );
}

export default PageLoader;
