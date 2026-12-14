/** Bowling pin and ball, drawn in the same line style as Lucide (which has no bowling icon). */
function BowlingIcon({ size = 24, strokeWidth = 2, ...rest }) {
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
      <path d="M14.5 5a2.5 2.5 0 0 1 5 0c0 1.7-1 2.4-1 4 0 2.2 2.5 3.6 2.5 7.5 0 2.2-.8 4-1.6 5.5h-4.8C13.8 20.5 13 18.7 13 16.5 13 12.6 15.5 11.2 15.5 9c0-1.6-1-2.3-1-4Z" />
      <path d="M15.5 8h3" />
      <circle cx="6.5" cy="17.5" r="4.5" />
      <path d="M5.5 15.5h.01M8 16h.01M6.5 17.8h.01" />
    </svg>
  );
}

export default BowlingIcon;
