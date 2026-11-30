'use client'

import { usePathname } from 'next/navigation'

import { dict } from '../../../lib/i18n'

// Chargement du tableau de bord : blocs gris immobiles à la place du contenu (aucun effet de brillance),
// qui n'apparaissent qu'après 200 ms pour ne pas clignoter quand la page arrive vite.
// (Un écran de chargement ne reçoit pas les paramètres de la route : la langue se lit dans l'adresse.)
export default function Loading() {
  const pathname = usePathname() ?? '/'
  const lang = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'fr'
  return (
    <div className="loading" aria-busy="true">
      <p className="visually-hidden" role="status">
        {dict(lang).loading}
      </p>
      <div className="skeleton skeleton--intro" />
      <div className="skeleton skeleton--filters" />
      <div className="skeleton-row">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton skeleton--total" />
        ))}
      </div>
      <div className="skeleton-grid">
        <div className="skeleton skeleton--map" />
        <div className="skeleton-stack">
          <div className="skeleton skeleton--chart" />
          <div className="skeleton skeleton--chart" />
        </div>
      </div>
    </div>
  )
}
