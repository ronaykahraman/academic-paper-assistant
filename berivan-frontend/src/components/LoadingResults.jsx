const PLACEHOLDERS = [1, 2, 3]

export default function LoadingResults() {
  return (
    <div className="results__list" aria-hidden="true">
      {PLACEHOLDERS.map((key) => (
        <div key={key} className="paper paper--loading">
          <div className="paper__head">
            <span className="skeleton skeleton--title" />
            <span className="skeleton skeleton--meta" />
          </div>
          <div className="paper__side">
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton skeleton--short" />
          </div>
          <div className="paper__body">
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton skeleton--short" />
          </div>
        </div>
      ))}
    </div>
  )
}
