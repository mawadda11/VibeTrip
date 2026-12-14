import { Link } from 'react-router-dom';

/**
 * Reusable button. Renders a <Link> when `to` is given, otherwise a <button>.
 * @param {'primary'|'accent'|'secondary'|'ghost'|'danger'} variant
 * @param {'normal'|'small'} size
 */
function Button({
  variant = 'primary',
  size = 'normal',
  block = false,
  to,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'small' && 'btn--small',
    block && 'btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
