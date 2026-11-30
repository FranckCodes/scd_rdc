// Découpe un texte en mots (et espaces/ponctuation) selon la langue.
// Intl.Segmenter gère aussi le chinois, qui n'a pas d'espaces entre les mots.
export function segmentWords(text: string, locale: string) {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' })
  return Array.from(segmenter.segment(text), (s) => s.segment)
}
