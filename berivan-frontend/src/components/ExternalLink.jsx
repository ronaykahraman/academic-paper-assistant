/** Pass only addresses already checked by getSafeUrl or parseDoi. */
export default function ExternalLink({ href, className, children }) {
  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  )
}
