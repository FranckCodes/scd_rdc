// Généré par maquette_to_site.py — ne pas modifier à la main.
// Adresse (sans /fr) → plan de travail de la maquette « Site complet · A ».
export const ROUTES: Record<string, { title: string | null; load: () => Promise<{ desktop: string; mobile: string }> }> = {
  '': { title: null, load: () => import('./accueil') },
  'a-propos': { title: "À propos", load: () => import('./apropos') },
  'programme': { title: "Programme", load: () => import('./programme') },
  'salon': { title: "Salon des projets", load: () => import('./salon') },
  'trophees': { title: "Trophées de la coopération", load: () => import('./trophees') },
  'partenariats': { title: "Partenariats", load: () => import('./partenariats') },
  'cooperation': { title: "Coopération internationale", load: () => import('./cooperation') },
  'participer': { title: "Participer", load: () => import('./participer') },
  'participer/formulaire': { title: "Participer › formulaire", load: () => import('./formulaire') },
  'actualites': { title: "Actualités", load: () => import('./actualites') },
  'actualites/article': { title: "Article", load: () => import('./article') },
  'presse': { title: "Presse", load: () => import('./presse') },
  'mediatheque': { title: "Médiathèque", load: () => import('./mediatheque') },
  'gouvernance': { title: "Gouvernance", load: () => import('./gouvernance') },
  'infos-pratiques': { title: "Infos pratiques", load: () => import('./infosPratiques') },
  'mentions-legales': { title: "Mentions légales · Confidentialité · Accessibilité", load: () => import('./legal') },
  'confidentialite': { title: "Mentions légales · Confidentialité · Accessibilité", load: () => import('./legal') },
  'accessibilite': { title: "Mentions légales · Confidentialité · Accessibilité", load: () => import('./legal') },
}
