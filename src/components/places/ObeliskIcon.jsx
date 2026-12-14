/** Monument (obelisk), drawn in the same line style as Lucide (which has no monument icon). */
function ObeliskIcon({ size = 24, strokeWidth = 2, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <path d="M9 18 10 6l2-3.5L14 6l1 12" />
      <path d="M10 6h4" />
      <path d="M6.5 18h11v3.5h-11z" />
    </svg>
  );
}

export default ObeliskIcon;
