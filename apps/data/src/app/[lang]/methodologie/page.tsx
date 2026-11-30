import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { dict, isLang, localPath, siteHref } from '../../../lib/i18n'

type Params = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const t = dict(lang).methodology
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { languages: { fr: '/methodologie', en: '/en/methodologie' } },
  }
}

// Méthodologie publique (analyse professionnelle, étape 2) : elle décrit les règles réellement appliquées
// par le code (statut « Confirmé », montants publiables, sources et dates obligatoires).
export default async function MethodologyPage({ params }: Params) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const t = dict(lang)
  const m = t.methodology
  return (
    <article className="methodology">
      <header className="intro">
        <span className="eyebrow">{t.intro.eyebrow}</span>
        <h1>
          {m.titleLight}
          <strong>{m.titleBold}</strong>
        </h1>
        <p>{m.intro}</p>
      </header>
      <div className="methodology__steps">
        {m.steps.map((step) => (
          <section key={step.title} className="panel">
            <h2>{step.title}</h2>
            <ul>
              {step.text.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="methodology__links">
        <Link href={localPath(lang, '/')}>{m.back}</Link>
        <a href={siteHref(lang, '/participer/contribution')}>{m.report}</a>
      </p>
    </article>
  )
}
