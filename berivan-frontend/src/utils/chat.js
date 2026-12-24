import {
  MAX_HISTORY_CHARACTERS,
  MAX_HISTORY_PAIRS,
  MAX_QUESTION_LENGTH,
} from '../config/chatLimits.js'

const STATUSES = ['answered', 'insufficient_evidence']

const cleanText = (value) => (typeof value === 'string' ? value.trim() : '')

/** The problem with a question in words, or '' when it can be sent. */
export function findQuestionProblem(question) {
  const { length } = question.trim()
  if (length === 0) return 'Enter a question first.'
  if (length > MAX_QUESTION_LENGTH) {
    const limit = MAX_QUESTION_LENGTH.toLocaleString('en-US')
    return `Shorten the question to ${limit} characters or fewer.`
  }
  return ''
}

/** The latest answered pairs that fit the limits, oldest first. */
export function buildHistory(turns) {
  const history = []
  let characters = 0
  for (const turn of [...turns].reverse()) {
    if (turn.status !== 'answered') continue
    const pair = { question: turn.question, answer: turn.response.answer }
    characters += pair.question.length + pair.answer.length
    if (
      history.length === MAX_HISTORY_PAIRS ||
      characters > MAX_HISTORY_CHARACTERS
    ) {
      break
    }
    history.unshift(pair)
  }
  return history
}

/** Keeps only the details a source really has, or null when it has none. */
function readSource(source) {
  const pageNumber = source?.pageNumber
  const details = {
    pageNumber:
      Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : null,
    excerpt: cleanText(source?.excerpt) || null,
    chunkId: cleanText(source?.chunkId) || null,
  }
  if (!Object.values(details).some((value) => value !== null)) {
    return null
  }

  return {
    ...details,
    cited: source?.cited === true,
    score: Number.isFinite(source?.score) ? source.score : null,
  }
}

/**
 * Checks a service response and throws when it cannot be trusted: wrong
 * document, wrong demo state, unknown status or no answer text.
 */
export function readChatResponse(response, { documentId, isDemoService }) {
  if (response?.documentId !== documentId) {
    throw new Error('The response does not belong to this PDF, so it is not shown.')
  }
  const { status, sources, isDemo } = response
  if (typeof isDemo !== 'boolean') {
    throw new Error(
      'The chat service did not report whether this is a demo response.',
    )
  }
  if (isDemo !== isDemoService) {
    throw new Error('The response does not match the mode of the chat service.')
  }
  if (!STATUSES.includes(status) || !Array.isArray(sources)) {
    throw new Error('The chat service returned an invalid response.')
  }

  const isAnswered = status === 'answered'
  const answer = isAnswered ? cleanText(response.answer) : null
  if (isAnswered && !answer) {
    throw new Error('The answer came back empty.')
  }
  if (sources.some((item) => item?.documentId && item.documentId !== documentId)) {
    throw new Error('A source belongs to another PDF, so the answer is not shown.')
  }

  return {
    status,
    answer,
    // Demo text has no evidence, so nothing may look like a source.
    sources: isDemo ? [] : sources.map(readSource).filter(Boolean),
    isDemo,
    model: cleanText(response.model) || null,
  }
}
