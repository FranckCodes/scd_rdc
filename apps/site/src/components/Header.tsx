import Image from 'next/image'
import Link from 'next/link'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { dataUrl } from '@/lib/data-url'

import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileMenu } from './MobileMenu'
import { NavLinks, type NavItem } from './NavLinks'
import { ThemeToggle } from './ThemeToggle'

export function navLinks(locale: Locale, t: Dictionary): NavItem[] {
  return [
    { href: `/${locale}/a-propos`, label: t.nav.about },
    { href: `/${locale}/programme`, label: t.nav.programme },
    { href: `/${locale}/salon`, label: t.nav.salon },
    { href: dataUrl(locale), label: t.nav.data, external: true },
    { href: `/${locale}/partenariats`, label: t.nav.partnerships },
    { href: `/${locale}/presse`, label: t.nav.press },
  ]
}

export function Header({ locale, t }: { locale: Locale; t: Dictionary }) {
  const links = navLinks(locale, t)
  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link href={`/${locale}`} className="site-header__logo">
          <Image className="logo-full" src="/brand/logo-transparent.png" alt="Semaine de la Coopération au Développement" width={185} height={56} priority />
        </Link>

        <NavLinks items={links} label={t.ui.mainNav} className="site-nav" />

        <LanguageSwitcher current={locale} label={t.ui.language} />
        <Link className="site-header__cta" href={`/${locale}/participer`}>
          {t.cta.participate}
        </Link>
        <ThemeToggle label={t.ui.darkMode} />

        <MobileMenu items={links} menuLabel={t.ui.menu} navLabel={t.ui.mainNav}>
          <LanguageSwitcher current={locale} label={t.ui.language} />
        </MobileMenu>
      </div>
    </header>
  )
}
