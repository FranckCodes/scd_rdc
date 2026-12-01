// Découpe un texte en mots (et espaces/ponctuation) selon la langue.
// Intl.Segmenter gère aussi le chinois, qui n'a pas d'espaces entre les mots.
export function segmentWords(text: string, locale: string) {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' })
  return Array.from(segmenter.segment(text), (s) => s.segment)
}

// Comme segmentWords, mais la ponctuation reste collée au mot qui la précède (« développement, »),
// pour qu'une virgule ou un point ne passe jamais seul en début de ligne quand chaque mot
// est dans sa propre boîte animée. Les espaces restent des éléments à part.
export function segmentWordGroups(text: string, locale: string) {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' })
  const groups: string[] = []
  for (const { segment, isWordLike } of segmenter.segment(text)) {
    const space = /^\s+$/.test(segment)
    const last = groups[groups.length - 1]
    if (!space && !isWordLike && last !== undefined && !/^\s+$/.test(last)) groups[groups.length - 1] = last + segment
    else groups.push(segment)
  }
  return groups
}
