import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import './Alert.css';

const ICONS = { error: CircleAlert, success: CircleCheck, info: Info };

/**
 * Feedback message box.
 * @param {'error'|'success'|'info'} type
 */
function Alert({ type = 'info', children }) {
  if (!children) return null;
  const Icon = ICONS[type];
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" className="alert__icon" />
      <div>{children}</div>
    </div>
  );
}

export default Alert;
