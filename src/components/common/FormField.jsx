/**
 * Labelled form control with optional icon, hint and inline error.
 * The error and hint are linked with aria-describedby for screen readers.
 * Pass `as="select"` or `as="textarea"` for other field types.
 */
function FormField({ id, label, error, hint, icon: Icon, as: Element = 'input', children, ...inputProps }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`form-field ${Icon ? 'form-field--with-icon' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="form-field__control">
        {Icon && (
          <span className="form-field__icon" aria-hidden="true">
            <Icon size={16} />
          </span>
        )}
        <Element id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps}>
          {children}
        </Element>
      </div>
      {hint && !error && (
        <p id={hintId} className="form-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="form-field__error">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
