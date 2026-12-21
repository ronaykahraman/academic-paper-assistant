import { MAX_PDF_BYTES, MAX_PDF_MB } from '../config/pdfLimits.js'

const PDF_TYPES = ['application/pdf', 'application/x-pdf']
const SIGNATURE = '%PDF-'
/** Readers accept a signature that starts within the first 1024 bytes. */
const SIGNATURE_RANGE = 1024

export function formatFileSize(bytes) {
  if (bytes < 1000) return `${bytes} bytes`
  const isSmall = bytes < 1000 * 1000
  const value = bytes / (isSmall ? 1000 : 1000 * 1000)
  const digits = isSmall ? 0 : 1
  return `${value.toLocaleString('en-US', { maximumFractionDigits: digits })} ${isSmall ? 'KB' : 'MB'}`
}

async function hasPdfSignature(file) {
  const buffer = await file.slice(0, SIGNATURE_RANGE).arrayBuffer()
  return new TextDecoder('latin1').decode(buffer).includes(SIGNATURE)
}

/**
 * Basic checks before a file is accepted: one file, name, type, size and the
 * PDF signature. They do not prove that the PDF is complete or readable. Only
 * the PDF service can find that out.
 *
 * @param {File[]} files
 * @returns {Promise<string>} The problem in words, or '' when the file passes.
 */
export async function findPdfProblem(files) {
  if (files.length > 1) return 'Choose one PDF at a time.'

  const [file] = files
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return 'This is not a PDF. Choose a file that ends in .pdf.'
  }
  // Some systems report no type. The other checks still apply then.
  if (file.type && !PDF_TYPES.includes(file.type.toLowerCase())) {
    return 'This file is named .pdf, but its type is not PDF.'
  }
  if (file.size === 0) return 'This file is empty.'
  if (file.size > MAX_PDF_BYTES) {
    return `This file is larger than the ${MAX_PDF_MB} MB limit.`
  }

  try {
    return (await hasPdfSignature(file))
      ? ''
      : 'This file is named .pdf, but its content is not a PDF.'
  } catch {
    return 'This file could not be read. Check that it still exists and try again.'
  }
}
