import { NextResponse, type NextRequest } from 'next/server'

// Langues de DATA :
// - le français reste à la racine : les adresses déjà publiées (/, /projets/…, /methodologie) ne changent pas ;
//   en interne, elles sont servies par app/[lang] avec lang = fr ;
// - l'anglais vit sous /en/… ;
// - /fr/… redirige vers l'adresse sans préfixe (une seule adresse par page).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1] ?? ''

  if (first === 'en') return NextResponse.next()

  const url = request.nextUrl.clone()
  if (first === 'fr') {
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }
  url.pathname = `/fr${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Ne pas toucher aux fichiers Next ni aux fichiers statiques (logo, icônes ODD, favicons).
  matcher: ['/((?!_next|brand|odd|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml).*)'],
}
