import './Toggle.css';

/**
 * Accessible on/off switch (role="switch"), used for privacy settings.
 */
function Toggle({ id, label, description, checked, onChange, disabled = false }) {
  return (
    <div className="toggle">
      <div className="toggle__text">
        <span id={`${id}-label`} className="toggle__label">
          {label}
        </span>
        {description && (
          <span id={`${id}-description`} className="toggle__description">
            {description}
          </span>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        className="toggle__switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

export default Toggle;
