/**
 * Small pill showing a group's status: Open, Full, Expired or Cancelled.
 * The status comes from utils/groupUtils.js (getGroupStatus).
 */
import { GROUP_STATUS_LABELS } from '../../utils/groupUtils';

const STATUS_CLASSES = {
  open: 'badge--success',
  full: 'badge--warning',
  past: 'badge--muted',
  cancelled: 'badge--error',
};

function GroupStatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_CLASSES[status]}`} data-status={status}>
      {GROUP_STATUS_LABELS[status]}
    </span>
  );
}

export default GroupStatusBadge;
