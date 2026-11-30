'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { dict, localPath, type Lang } from '../../lib/i18n'

// La page « introuvable » ne reçoit pas les paramètres de la route : la langue se lit dans l'adresse.
export default function NotFound() {
  const pathname = usePathname() ?? '/'
  const lang: Lang = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'fr'
  const t = dict(lang).notFound
  return (
    <section className="notice" aria-labelledby="introuvable-titre">
      <h1 id="introuvable-titre">{t.title}</h1>
      <p>{t.text}</p>
      <p>
        <Link href={localPath(lang, '/')}>
          <span aria-hidden="true">←</span> {t.back}
        </Link>
      </p>
    </section>
  )
}
