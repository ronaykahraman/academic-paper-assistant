import { readCriteria, readScore } from '../utils/ranking.js'
import ScoreRow from './ScoreRow.jsx'

export default function RankingPanel({ paper, scoreMax, paperTitle }) {
  const score = readScore(paper.score, scoreMax)
  const criteria = readCriteria(paper, scoreMax)
  const hasCriteria = criteria.some((criterion) => criterion.score !== null)

  if (score === null && !hasCriteria) {
    return <p className="ranking ranking--missing">Ranking not available</p>
  }

  return (
    <div className="ranking">
      <ScoreRow label="Ranking score" score={score} scoreMax={scoreMax} isOverall />
      {hasCriteria ? (
        <details className="ranking__details">
          <summary>
            Why this paper?
            <span className="visually-hidden"> Scores for {paperTitle}</span>
          </summary>
          <div className="ranking__criteria">
            {criteria.map((criterion) => (
              <ScoreRow
                key={criterion.key}
                label={criterion.label}
                score={criterion.score}
                scoreMax={scoreMax}
              />
            ))}
          </div>
        </details>
      ) : (
        <p className="ranking__note">Criterion scores not available</p>
      )}
    </div>
  )
}
