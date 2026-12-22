const SOURCE_LABELS = {
  abstract: 'Based on the abstract only, not the full paper.',
  fullText: 'Based on the full text of the paper.',
}

/** The summary is rendered as text, so markup from a model is never executed. */
export default function SummaryResult({ id, result }) {
  const { summary, basedOn, model, isDemo } = result

  return (
    <div id={id} className="summary__result">
      {isDemo && (
        <p>
          <strong>Demo summary.</strong> Placeholder text. No AI model wrote this.
        </p>
      )}
      <p className="summary__text">{summary}</p>
      <div className="summary__meta">
        <p>{SOURCE_LABELS[basedOn] ?? 'The service did not report its source text.'}</p>
        {model && !isDemo && <p>Model: {model}</p>}
        {!isDemo && (
          <p>AI-generated. It can contain mistakes, so check it against the paper.</p>
        )}
      </div>
    </div>
  )
}
