// Adresse de SCD-RDC DATA dans la langue de la page : français à la racine, anglais sous /en
// (DATA n'existe qu'en français et en anglais : chinois, russe et arabe mènent à l'anglais).
// dataUrl('en', '/?odd=3#odd-titre') → https://data.scd-rdc.org/en?odd=3#odd-titre
export function dataUrl(locale: string, path = '/') {
  const base = (process.env.NEXT_PUBLIC_DATA_URL || 'http://localhost:3001').replace(/\/+$/, '')
  if (locale === 'fr') return `${base}${path}`
  return `${base}/en${path === '/' ? '' : path.replace(/^\/(?=[?#])/, '')}`
}
