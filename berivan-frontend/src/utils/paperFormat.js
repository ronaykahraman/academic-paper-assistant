/** Helpers that decide what a paper card may show. Missing data stays missing. */

export const NOT_AVAILABLE = 'Not available'

const DOI_PREFIX = /^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i
const DOI_PATTERN = /^10\.\d{4,9}\/\S+$/

/** Trimmed text, or the fallback when the value is missing or blank. */
export function textOr(value, fallback = NOT_AVAILABLE) {
  const text = value === null || value === undefined ? '' : String(value).trim()
  return text || fallback
}

/** 0 is a known count and is shown as "0". Only an unknown count is missing. */
export function formatCitations(count) {
  return Number.isInteger(count) && count >= 0
    ? count.toLocaleString('en-US')
    : NOT_AVAILABLE
}

/**
 * Returns a normalized link, or null unless it is an absolute http(s) address.
 * Rejects javascript:, data: and relative links, embedded credentials, and
 * host names without a dot.
 */
export function getSafeUrl(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value.trim())
    const isWeb = url.protocol === 'https:' || url.protocol === 'http:'
    const hasCredentials = Boolean(url.username || url.password)
    return isWeb && !hasCredentials && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

/** Accepts "10.x/y", "doi:10.x/y" or a doi.org link. Returns null otherwise. */
export function parseDoi(value) {
  if (typeof value !== 'string') return null
  const doi = value.trim().replace(DOI_PREFIX, '')
  if (!DOI_PATTERN.test(doi)) return null
  const path = doi.split('/').map(encodeURIComponent).join('/')
  return { label: doi, href: `https://doi.org/${path}` }
}
