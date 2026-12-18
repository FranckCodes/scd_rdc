import { NextResponse, type NextRequest } from 'next/server'

import { isLocale } from './i18n/config'

// Nouveau site (direction A) : français seulement pour l'instant.
// « / » et toute page sans langue mènent à /fr/… ; les anciennes adresses en anglais, chinois,
// russe ou arabe (/en/…, /zh/…) mènent à la même page en français.
const SITE_LOCALE = 'fr'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const [, first = '', ...rest] = pathname.split('/')
  if (first === SITE_LOCALE) return NextResponse.next()

  const url = request.nextUrl.clone()
  const tail = isLocale(first) ? rest.join('/') : pathname.replace(/^\/+/, '')
  url.pathname = `/${SITE_LOCALE}${tail ? `/${tail}` : ''}`
  return NextResponse.redirect(url)
}

export const config = {
  // Ne pas toucher à l'administration, à l'API, aux fichiers Next ni aux fichiers statiques.
  matcher: ['/((?!admin|api|_next|brand|images|maquette|media|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml).*)'],
}
