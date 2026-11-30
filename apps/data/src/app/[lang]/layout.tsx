import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { FONT_BASE_URL } from '@scd/ui/fonts'
import '@scd/ui/tokens.css'
import '@scd/ui/motion.css'
import '../styles.css'

import { LanguageSwitch } from '../../components/LanguageSwitch'
import { dict, isLang, LANGS, localPath, siteHref, type Lang } from '../../lib/i18n'
import { getProjects } from '../../lib/projects'

// Mise en page de SCD-RDC DATA, en français (racine) et en anglais (/en).
// Les autres langues du site (ZH, RU, AR) renvoient vers la version anglaise.

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> }

// Pas de dynamicParams = false ici : il s'appliquerait aussi aux fiches validées après la compilation.
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const { mode } = await getProjects(lang)
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_DATA_URL || 'https://data.scd-rdc.org'),
    title: { default: 'SCD-RDC DATA', template: '%s · SCD-RDC DATA' },
    description: dict(lang).meta.description,
    alternates: { languages: { fr: '/', en: '/en' } },
    // Les données d'illustration (projets fictifs) ne doivent jamais être indexées
    robots: mode === 'demo' ? { index: false, follow: false } : undefined,
  }
}

export default async function LangLayout({ children, params }: Props) {
  const { lang: raw } = await params
  if (!isLang(raw)) notFound()
  const lang: Lang = raw
  const t = dict(lang)
  const { mode } = await getProjects(lang)

  return (
    <html lang={t.htmlLang} dir="ltr">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONT_BASE_URL} />
      </head>
      <body>
        <a className="skip-link" href="#contenu">
          {t.skip}
        </a>
        {mode === 'demo' && (
          <p className="demo-banner" role="note">
            <strong>{t.banner.lead}</strong> {t.banner.before} <strong>{t.banner.strong}</strong>
            {t.banner.after}
          </p>
        )}
        <header className="topbar">
          <div className="topbar__inner">
            <Link href={localPath(lang, '/')} className="topbar__brand" aria-label={t.topbar.home}>
              <Image src="/brand/logo-h-bleu.png" alt="" width={159} height={48} priority />
              <span className="topbar__product" aria-hidden="true">
                DATA
              </span>
            </Link>
            <div className="topbar__end">
              <LanguageSwitch lang={lang} label={t.topbar.langLabel} other={t.topbar.otherLang} short={t.topbar.otherLangShort} />
              <a className="topbar__back" href={siteHref(lang)}>
                <span aria-hidden="true">←</span> {t.topbar.back}
              </a>
            </div>
          </div>
        </header>
        <main id="contenu">{children}</main>
        <footer className="footer">
          <div className="footer__inner">
            <p>
              <strong>SCD-RDC DATA</strong> · {t.footer.about}
            </p>
            <p>{t.footer.map}</p>
            <ul className="footer__links">
              <li>
                <Link href={localPath(lang, '/methodologie')}>{t.footer.methodology}</Link>
              </li>
              <li>
                <a href={siteHref(lang, '/mentions-legales')}>{t.footer.legal}</a>
              </li>
              <li>
                <a href={siteHref(lang, '/confidentialite')}>{t.footer.privacy}</a>
              </li>
              <li>
                <a href={siteHref(lang, '/accessibilite')}>{t.footer.accessibility}</a>
              </li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  )
}
