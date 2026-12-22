import Icon from './Icon.jsx'

/** Shared layout for the initial, empty and error states. */
export default function StatusMessage({ title, children, tone = 'neutral', action }) {
  return (
    <div
      className={`status status--${tone}`}
      role={tone === 'error' ? 'alert' : undefined}
    >
      {tone === 'error' && <Icon name="alert" className="status__icon" />}
      <h2 className="status__title">{title}</h2>
      <p className="status__text">{children}</p>
      {action}
    </div>
  )
}
