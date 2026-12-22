import { formatScore } from '../utils/ranking.js'

/**
 * A labelled score. The number is always written out, so the bar is never the
 * only way to read it. Without a known maximum there is no bar to draw.
 */
export default function ScoreRow({ label, score, scoreMax, isOverall = false }) {
  const className = `score${isOverall ? ' score--overall' : ''}`

  if (score === null) {
    return (
      <div className={className}>
        <span className="score__label">{label}</span>
        <span className="score__missing">Not available</span>
      </div>
    )
  }

  const value = formatScore(score)
  return (
    <div className={className}>
      <span className="score__label">{label}</span>
      <span className="score__value">
        {value}
        {scoreMax !== null && (
          <span className="score__max"> / {formatScore(scoreMax)}</span>
        )}
      </span>
      {scoreMax !== null && (
        <div
          className="score__track"
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={scoreMax}
          aria-valuenow={score}
          aria-valuetext={`${value} out of ${formatScore(scoreMax)}`}
        >
          <div
            className="score__fill"
            style={{ width: `${(score / scoreMax) * 100}%` }}
          />
        </div>
      )}
    </div>
  )
}
