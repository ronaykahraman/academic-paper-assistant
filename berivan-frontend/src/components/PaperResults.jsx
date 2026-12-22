import { usePaperSummary } from '../hooks/usePaperSummary.js'
import { isDemoService } from '../services/summaryService.js'
import { textOr } from '../utils/paperFormat.js'
import {
  getScoreMax,
  readCriteria,
  readScore,
  splitByRanking,
} from '../utils/ranking.js'
import PaperCard from './PaperCard.jsx'
import PaperSummary from './PaperSummary.jsx'

function topTitle(count) {
  return count === 1
    ? 'Top recommended paper'
    : `Top ${count} recommended papers`
}

/** Results with a recommended section when ranking exists, a plain list if not. */
export default function PaperResults({ papers, ranking, isDemo }) {
  const { activeId, getSummary, generate, cancel } = usePaperSummary()
  const scoreMax = getScoreMax(ranking)
  const { top, others } = splitByRanking(papers, scoreMax)
  const hasScores = papers.some(
    (paper) =>
      readScore(paper.score, scoreMax) !== null ||
      readCriteria(paper, scoreMax).some(({ score }) => score !== null),
  )

  const renderCard = (paper, position) => (
    <li key={paper.id}>
      <PaperCard
        paper={paper}
        isDemo={isDemo}
        position={position}
        showRanking={hasScores}
        scoreMax={scoreMax}
        summary={
          <PaperSummary
            paper={paper}
            paperTitle={textOr(paper.title, 'untitled paper')}
            summary={getSummary(paper.id)}
            isBlocked={activeId !== null && activeId !== paper.id}
            onGenerate={generate}
            onCancel={cancel}
          />
        }
      />
    </li>
  )

  return (
    <>
      {isDemoService && (
        <p className="results__notice">
          AI summaries are in demo mode. No AI model is connected yet.
        </p>
      )}

      {ranking?.isTestFixture && (
        <p className="results__test-notice">
          <strong>Test scores.</strong> These numbers were written by hand to
          check the interface. No ranking algorithm produced them.
        </p>
      )}

      {top.length > 0 ? (
        <section className="results__group" aria-labelledby="top-papers">
          <h2 id="top-papers" className="results__title">
            {topTitle(top.length)}
          </h2>
          <ol className="results__list">
            {top.map((paper, index) => renderCard(paper, index + 1))}
          </ol>
        </section>
      ) : (
        <p className="results__notice">
          Ranking not available. Papers are shown in the order they were received.
        </p>
      )}

      {others.length > 0 &&
        (top.length > 0 ? (
          <section className="results__group" aria-labelledby="other-papers">
            <h2 id="other-papers" className="results__title">
              Other results
            </h2>
            <ul className="results__list">
              {others.map((paper) => renderCard(paper))}
            </ul>
          </section>
        ) : (
          <ul className="results__list">
            {others.map((paper) => renderCard(paper))}
          </ul>
        ))}
    </>
  )
}
