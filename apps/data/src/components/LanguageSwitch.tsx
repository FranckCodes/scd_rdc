'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'

import type { Lang } from '../lib/i18n'

// Passage FR ⇄ EN en restant sur la même page (et avec les mêmes filtres du tableau de bord).
// Français à la racine, anglais sous /en : seule l'amorce de l'adresse change.

type Props = { lang: Lang; label: string; other: string; short: string }

function switchPath(pathname: string, to: Lang) {
  const bare = pathname === '/en' ? '/' : pathname.startsWith('/en/') ? pathname.slice(3) : pathname
  if (to === 'fr') return bare
  return bare === '/' ? '/en' : `/en${bare}`
}

function SwitchLink({ lang, label, other, short, search }: Props & { search: string }) {
  const pathname = usePathname() ?? '/'
  const to: Lang = lang === 'fr' ? 'en' : 'fr'
  return (
    <nav className="lang-switch" aria-label={label}>
      <a href={`${switchPath(pathname, to)}${search}`} hrefLang={to} lang={to}>
        <span aria-hidden="true">{short}</span>
        <span className="visually-hidden">{other}</span>
      </a>
    </nav>
  )
}

function SwitchLinkWithQuery(props: Props) {
  const query = useSearchParams()?.toString()
  return <SwitchLink {...props} search={query ? `?${query}` : ''} />
}

export function LanguageSwitch(props: Props) {
  // Pages statiques : l'adresse sans filtres d'abord, puis complétée dans le navigateur.
  return (
    <Suspense fallback={<SwitchLink {...props} search="" />}>
      <SwitchLinkWithQuery {...props} />
    </Suspense>
  )
}
