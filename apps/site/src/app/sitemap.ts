import type { MetadataRoute } from 'next'

// Plan du site (référencement) : pages de la maquette « Site complet · A ».
// (les pages d'exemple « formulaire » et « article » n'y figurent pas)
export const revalidate = 3600

const BASE = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
const PAGES = ['', 'a-propos', 'programme', 'salon', 'trophees', 'partenariats', 'cooperation', 'participer', 'actualites', 'presse', 'mediatheque', 'gouvernance', 'infos-pratiques', 'mentions-legales', 'confidentialite', 'accessibilite']

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${BASE}/fr${p ? `/${p}` : ''}` }))
}
