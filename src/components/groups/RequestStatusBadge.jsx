/**
 * Pill showing a join request's status: Pending, Accepted or Declined.
 */
const REQUEST_STATUS = {
  pending: { label: 'Pending', className: 'badge--warning' },
  accepted: { label: 'Accepted', className: 'badge--success' },
  declined: { label: 'Declined', className: 'badge--error' },
};

function RequestStatusBadge({ status }) {
  const { label, className } = REQUEST_STATUS[status] || REQUEST_STATUS.pending;
  return (
    <span className={`badge ${className}`} data-request-status={status}>
      {label}
    </span>
  );
}

export default RequestStatusBadge;
