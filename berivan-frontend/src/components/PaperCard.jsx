import {
  NOT_AVAILABLE,
  formatCitations,
  getSafeUrl,
  parseDoi,
  textOr,
} from '../utils/paperFormat.js'
import DemoBadge from './DemoBadge.jsx'
import ExternalLink from './ExternalLink.jsx'
import Icon from './Icon.jsx'
import PaperAbstract from './PaperAbstract.jsx'
import PaperAuthors from './PaperAuthors.jsx'
import RankingPanel from './RankingPanel.jsx'

function Detail({ label, children }) {
  const isMissing = children === NOT_AVAILABLE
  return (
    <div>
      <dt className="paper__label">{label}</dt>
      <dd className={isMissing ? 'paper__missing' : undefined}>{children}</dd>
    </div>
  )
}

/**
 * One search result. `position` is set only for recommended papers.
 * `summary` is the AI summary section, placed below the abstract.
 * On wide screens the facts stand in a side column, like notes in a margin.
 */
export default function PaperCard({
  paper,
  isDemo,
  position,
  showRanking = false,
  scoreMax = null,
  summary = null,
}) {
  const title = textOr(paper.title, 'Title not available')
  const doi = parseDoi(paper.doi)
  const paperUrl = getSafeUrl(paper.url)

  return (
    <article className={`paper${position ? ' paper--ranked' : ''}`}>
      <div className="paper__head">
        <div className="paper__heading">
          <div className="paper__title-group">
            {position && (
              <span className="paper__position">
                <span className="visually-hidden">Rank </span>
                {position}
              </span>
            )}
            <h3 className="paper__title">{title}</h3>
          </div>
          {isDemo && <DemoBadge />}
        </div>
        <PaperAuthors authors={paper.authors} />
      </div>

      <div className="paper__side">
        {showRanking && (
          <RankingPanel paper={paper} scoreMax={scoreMax} paperTitle={title} />
        )}

        <dl className="paper__details">
          <Detail label="Year">{textOr(paper.year)}</Detail>
          <Detail label="Type">{textOr(paper.publicationType)}</Detail>
          <Detail label="Source">{textOr(paper.source)}</Detail>
          <Detail label="Citations">{formatCitations(paper.citations)}</Detail>
          <Detail label="DOI">
            {doi ? (
              <ExternalLink href={doi.href}>{doi.label}</ExternalLink>
            ) : (
              NOT_AVAILABLE
            )}
          </Detail>
        </dl>

        {paperUrl && (
          <ExternalLink href={paperUrl} className="button paper__link">
            View Paper
            <span className="visually-hidden">: {title}</span>
            <Icon name="external" />
          </ExternalLink>
        )}
      </div>

      <div className="paper__body">
        <PaperAbstract text={paper.abstract} paperTitle={title} />
        {summary}
      </div>
    </article>
  )
}
