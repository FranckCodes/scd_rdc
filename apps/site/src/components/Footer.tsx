import Image from 'next/image'
import Link from 'next/link'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { getHomeDictionary } from '@/i18n/home'
import { getPageDictionary } from '@/i18n/pages'

import { navLinks } from './Header'

type Social = { network: string; url: string; id?: string | null }

export function Footer({ locale, t, email, social = [] }: { locale: Locale; t: Dictionary; email: string; social?: Social[] }) {
  const s3 = getPageDictionary(locale).step3
  return (
    <footer className="site-footer">
      {/* Appel à contribuer, sur la photo du fleuve (direction D) */}
      <div className="container site-footer__cta">
        <p className="site-footer__cta-text">{getHomeDictionary(locale).footerCta}</p>
        <Link className="btn-pill" href={`/${locale}/participer`}>
          {t.cta.interest}
          <span className="btn-pill__icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 11 11 3M5 3h6v6" />
            </svg>
          </span>
        </Link>
      </div>
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Image src="/brand/logo-transparent.png" alt="Semaine de la Coopération au Développement" width={159} height={48} />
          <p>{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.ui.siteMap} className="site-footer__nav">
          {navLinks(locale, t).map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          <Link href={`/${locale}/participer`}>{t.cta.participate}</Link>
          <Link href={`/${locale}/infos-pratiques`}>{t.nav.practical}</Link>
          <Link href={`/${locale}/gouvernance`}>{getPageDictionary(locale).governance.link}</Link>
          <Link href={`/${locale}/cooperation`}>{s3.coopTitle}</Link>
          <Link href={`/${locale}/mediatheque`}>{s3.gallery}</Link>
        </nav>
        <div className="site-footer__contact">
          <a href={`mailto:${email}`}>{email}</a>
          <span>www.scd-rdc.org</span>
          {social.length > 0 && (
            <ul className="social" aria-label={s3.follow}>
              {social.map((s) => (
                <li key={s.id ?? s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer me">
                    {s.network === 'x' ? 'X' : s.network.charAt(0).toUpperCase() + s.network.slice(1).replace('linkedin', 'LinkedIn').replace('youtube', 'YouTube').replace('tiktok', 'TikTok').replace('whatsapp', 'WhatsApp')}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="container site-footer__legal">
        <span>© {new Date().getFullYear()} SCD-RDC</span>
        <div>
          <Link href={`/${locale}/mentions-legales`}>{t.footer.legal}</Link>
          <Link href={`/${locale}/confidentialite`}>{t.footer.privacy}</Link>
          <Link href={`/${locale}/accessibilite`}>{t.footer.accessibility}</Link>
        </div>
      </div>
    </footer>
  )
}
