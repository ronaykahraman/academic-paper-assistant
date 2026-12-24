function normalize(value) {
  return value.replace(/\s+/g, ' ').trim()
}

export function findHighlightRanges(items, excerpts) {
  let text = ''
  const positions = []

  items.forEach((item, index) => {
    if (text && !text.endsWith(' ')) {
      text += ' '
      positions.push(null)
    }

    for (let offset = 0; offset < item.length; offset++) {
      const char = item[offset]

      if (/\s/.test(char)) {
        if (!text || text.endsWith(' ')) continue
        text += ' '
      } else {
        text += char
      }

      positions.push({ index, offset })
    }
  })

  const ranges = []

  for (const excerpt of excerpts) {
    const target = normalize(excerpt)
    if (!target) continue

    const start = text.indexOf(target)

    if (start === -1) continue

    if (text.indexOf(target, start + 1) !== -1) continue

    const matched = positions
      .slice(start, start + target.length)
      .filter(Boolean)

    if (matched.length === 0) continue

    ranges.push({
      start: matched[0],
      end: matched[matched.length - 1],
    })
  }

  return ranges
}

export function getHighlightRects(textLayer, container, excerpts) {
  const ranges = findHighlightRanges(
    textLayer.textContentItemsStr,
    excerpts
  )

  const bounds = container.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return []

  const rectangles = []

  for (const { start, end } of ranges) {
    for (let index = start.index; index <= end.index; index++) {
      const node = textLayer.textDivs[index]?.firstChild

      if (!node || node.nodeType !== 3) continue

      const from = index === start.index ? start.offset : 0
      const to = index === end.index
        ? end.offset + 1
        : node.length

      if (from >= to || to > node.length) continue

      const range = document.createRange()
      range.setStart(node, from)
      range.setEnd(node, to)

      for (const rect of range.getClientRects()) {
        if (!rect.width || !rect.height) continue

        rectangles.push({
          left: (rect.left - bounds.left) / bounds.width * 100,
          top: (rect.top - bounds.top) / bounds.height * 100,
          width: rect.width / bounds.width * 100,
          height: rect.height / bounds.height * 100,
        })
      }
    }
  }

  return rectangles
}
