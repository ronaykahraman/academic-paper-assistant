/** Two lines of text inside citation brackets. */
export default function BrandMark({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7.5 4H4v16h3.5M16.5 4H20v16h-3.5" />
      <path className="brand-mark__text" d="M9 9.5h6M9 14.5h4" />
    </svg>
  )
}
