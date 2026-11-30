import Image from 'next/image'
import type React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import { Arrow } from '@/components/Arrow'
import { ComponentsShowcase } from '@/components/ComponentsShowcase'
import { Countdown } from '@/components/Countdown'
import { CountUp } from '@/components/CountUp'
import { MissionReveal } from '@/components/MissionReveal'
import { notOrganiserWhere, Organisers } from '@/components/Organisers'
import { SdgSection } from '@/components/SdgSection'
import { VideoPlayer } from '@/components/VideoPlayer'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHomeDictionary } from '@/i18n/home'
import { getPageDictionary } from '@/i18n/pages'
import { componentKeys, sectorKeys, sectorLabel } from '@/i18n/sectors'
import { dataUrl } from '@/lib/data-url'
import { eventPhase } from '@/lib/event-time'
import { segmentWords } from '@/lib/words'

// Une photo de terrain par composante (illustration, non contractuelle)
const componentImages = ['/images/masina.jpg', '/images/port.jpg', '/images/yambendu.jpg', '/images/yaligimba.jpg', '/images/masina.jpg']

// Page d'accueil — direction D « Immersif » (adoptée le 30 novembre 2026), sur la charte et le TDR §7.
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const h = getHomeDictionary(locale)

  const payload = await getPayload({ config })
  const [event, news, partners, offers] = await Promise.all([
    payload.findGlobal({ slug: 'event-info', locale }),
    payload.find({ collection: 'news', locale, limit: 3, sort: '-publishedAt', where: { _status: { equals: 'published' } } }),
    // Règle TDR §13 : seuls les partenaires confirmés ET dont le logo est autorisé sont affichés.
    payload.find({
      collection: 'partners',
      limit: 12,
      sort: 'order',
      where: { and: [{ validationStatus: { equals: 'confirme' } }, { logoAuthorized: { equals: true } }, notOrganiserWhere] },
    }),
    payload.findGlobal({ slug: 'offers', locale, depth: 1 }),
  ])
  // Comité de patronage : seules les personnalités confirmées (désignation officielle et accord)
  const patrons = await payload.find({
    collection: 'governance',
    locale,
    depth: 1,
    limit: 12,
    sort: 'order',
    overrideAccess: false,
    where: { body: { equals: 'patronage' } },
  })
  const s3 = getPageDictionary(locale).step3
  // Données structurées de l'événement (référencement) : la date n'est donnée que si elle est confirmée.
  const site = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Semaine de la Coopération au Développement – RDC (SCD-RDC)',
    description: t.hero.positioning,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    ...(event.datesConfirmed && event.startDate ? { startDate: event.startDate.slice(0, 10) } : {}),
    ...(event.datesConfirmed && event.endDate ? { endDate: event.endDate.slice(0, 10) } : {}),
    location: {
      '@type': 'Place',
      name: event.venueConfirmed && event.venue ? event.venue : event.city || 'Kinshasa',
      address: { '@type': 'PostalAddress', addressLocality: 'Kinshasa', addressCountry: 'CD' },
    },
    image: `${site}/images/og-scd-rdc.png`,
    url: `${site}/${locale}`,
    organizer: { '@type': 'Organization', name: 'SCD-RDC', url: site },
  }
  // Film de présentation : seulement une fois validé
  const film = offers.videoPublished && offers.videoUrl ? offers : null
  const filmPoster = film?.videoPoster && typeof film.videoPoster === 'object' ? film.videoPoster.url : null
  const quickHrefs = ['partenaire', 'exposant', 'manifestation-interet', 'partenaire'].map((f) => `/${locale}/participer/${f}`)

  const pending = (confirmed?: boolean | null) =>
    confirmed ? null : <span className="muted"> · {t.ui.toConfirm}</span>
  const ruleColors = ['var(--scd-navy)', 'var(--scd-sky)', 'var(--scd-green)', 'var(--scd-yellow)', 'var(--scd-red)']
  const formatDate = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })
  // Compte à rebours : seulement si les dates sont confirmées officiellement ET le premier jour saisi.
  const countdownStart = event.datesConfirmed && event.startDate ? event.startDate : null
  const phase = countdownStart ? eventPhase(new Date(), countdownStart, event.endDate) : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {/* ACCROCHE PLEIN ÉCRAN (direction D) : l'en-tête se pose sur la photo (voir styles.css, .hero-d) */}
      <section className="hero-d">
        <Image
          className="hero-d__photo"
          src="/images/yaligimba.jpg"
          alt={h.heroAlt}
          fill
          sizes="100vw"
          priority
        />
        <div className="container hero-d__main">
          <span className="eyebrow eyebrow--light">
            {t.hero.eyebrow} · {event.city} · {event.dates}
          </span>
          {/* Titre : chaque mot monte de derrière un cache au chargement (voir .hero-d__word) */}
          <h1 className="hero-d__title">
            {segmentWords(t.hero.titleLight + t.hero.titleBold, locale).map((w, i) =>
              w.trim() ? (
                <span key={i} className="hero-d__word">
                  <span style={{ '--i': i } as React.CSSProperties}>{w}</span>
                </span>
              ) : (
                w
              ),
            )}
          </h1>
          <p className="hero-d__lead">{t.hero.positioning}</p>
          {countdownStart && phase && phase.kind !== 'after' && (
            <Countdown
              start={countdownStart}
              end={event.endDate}
              initial={phase}
              locale={locale}
              labels={t.countdown}
              programmeHref={`/${locale}/programme`}
            />
          )}
          <div className="actions hero-d__actions">
            <Link className="btn-pill" href={`/${locale}/participer`}>
              {t.cta.interest}
              <span className="btn-pill__icon" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 11 11 3M5 3h6v6" />
                </svg>
              </span>
            </Link>
            <Link className="link-arrow hero-d__secondary" href={`/${locale}/programme`}>
              {t.cta.programme} <Arrow />
            </Link>
          </div>
        </div>

        {/* INFOS CLÉS */}
        <div className="container hero-d__foot">
          <dl className="hero-d__infos">
            <div>
              <dt>{t.info.dates}</dt>
              <dd>
                {event.dates}
                {pending(event.datesConfirmed)}
              </dd>
            </div>
            <div>
              <dt>{t.info.place}</dt>
              <dd>
                {event.city}
                {event.venue ? ` · ${event.venue}` : ''}
                {pending(event.venueConfirmed)}
              </dd>
            </div>
            <div>
              <dt>{t.info.format}</dt>
              <dd>{event.format}</dd>
            </div>
          </dl>
          <span className="hero-d__credit">{h.photoCredit}</span>
        </div>
      </section>

      {/* MISSION RÉVÉLÉE AU DÉFILEMENT */}
      <MissionReveal locale={locale} text={h.mission} closing={h.missionClosing} />

      {/* QUATRE ACCÈS DIRECTS (analyse, étape 2) */}
      <section className="section section--tight" aria-labelledby="quick-title">
        <div className="container stack">
          <h2 className="h2" id="quick-title">
            <strong>{t.quick.title}</strong>
          </h2>
          <ul className="quick">
            {t.quick.items.map((item, i) => (
              <li key={item.label}>
                <Link className="quick__link" href={quickHrefs[i]}>
                  <span className="quick__label">
                    {item.label} <Arrow />
                  </span>
                  <span className="quick__text">{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {film && (
        <section className="section" aria-labelledby="film-title">
          <div className="container stack">
            <h2 className="h2" id="film-title">
              <strong>{film.videoTitle || t.film.title}</strong>
            </h2>
            <div className="video">
              <VideoPlayer url={film.videoUrl!} poster={filmPoster} title={film.videoTitle || t.film.title} playLabel={t.film.play} />
            </div>
          </div>
        </section>
      )}

      {/* COMPOSANTES : liste + panneau photo (accordéon sur mobile) */}
      <section className="section section--alt" aria-labelledby="components-title">
        <div className="container stack stack--lg">
          <div className="section__head">
            <div className="stack">
              <h2 className="h2 h2--d" id="components-title">
                {t.components.titleLight}
                {t.components.titleBold}
              </h2>
              <p className="text-muted">{h.componentsIntro}</p>
            </div>
            <Link className="link-arrow" href={`/${locale}/programme`}>
              {t.cta.programme} <Arrow />
            </Link>
          </div>
          <ComponentsShowcase
            more={h.more}
            items={t.components.items.map((item, i) => ({
              title: item.title,
              text: item.text,
              href: componentKeys[i] === 'trophees' ? `/${locale}/trophees` : `/${locale}/programme`,
              image: componentImages[i],
              color: ruleColors[i],
            }))}
          />
        </div>
      </section>

      {/* SECTEURS EN GRAND : chacun mène à ses fiches sur DATA */}
      <section className="section" aria-labelledby="sectors-title">
        <div className="container sectors-d">
          <div className="stack">
            <h2 className="eyebrow" id="sectors-title">
              {h.sectorsEyebrow}
            </h2>
            <ul className="sectors-d__list">
              {sectorKeys.map((key) => (
                <li key={key}>
                  <a href={dataUrl(locale, `/?secteur=${key}`)}>{sectorLabel(key, locale)}</a>
                </li>
              ))}
            </ul>
            <p className="text-muted">{h.sectorsText}</p>
          </div>
          <div className="sectors-d__photo">
            <Image src="/images/port.jpg" alt="" fill sizes="(max-width: 900px) 100vw, 40vw" />
          </div>
        </div>
      </section>

      {/* SCD-RDC DATA : bloc sombre, chiffres réels uniquement */}
      <section className="section section--flush-top">
        <div className="container">
          <div className="data-d">
            <div className="stack">
              <span className="eyebrow data-d__eyebrow">{t.data.eyebrow}</span>
              <h2 className="h2 h2--d">
                {t.data.titleLight}
                {t.data.titleBold}
              </h2>
              <p className="data-d__text">{t.data.text}</p>
              <a className="btn-pill" href={dataUrl(locale)}>
                {t.cta.data}
                <span className="btn-pill__icon btn-pill__icon--navy" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 11 11 3M5 3h6v6" />
                  </svg>
                </span>
              </a>
            </div>
            <dl className="data-d__figures">
              <div>
                <dt>{h.figures.provinces}</dt>
                <dd>
                  <CountUp value={26} />
                </dd>
              </div>
              <div>
                <dt>{h.figures.sdgs}</dt>
                <dd>
                  <CountUp value={17} />
                </dd>
              </div>
              <div>
                <dt>{h.figures.sample}</dt>
                <dd>
                  <CountUp value={50} />
                </dd>
              </div>
              <div>
                <dt>{h.figures.sheetText}</dt>
                <dd className="data-d__word">{h.figures.sheet}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* OBJECTIFS DE DÉVELOPPEMENT DURABLE */}
      <SdgSection locale={locale} labels={t.sdgs} />

      {/* COMITÉ DE PATRONAGE */}
      {patrons.docs.length > 0 && (
        <section className="section" aria-labelledby="patronage-title">
          <div className="container stack">
            <h2 className="h2" id="patronage-title">
              <strong>{s3.patronage}</strong>
            </h2>
            <ul className="patrons">
              {patrons.docs.map((m) => {
                const photo = m.photo && typeof m.photo === 'object' && m.photo.url ? m.photo : null
                return (
                  <li key={m.id}>
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo.url!} alt="" width={96} height={96} loading="lazy" decoding="async" />
                    )}
                    <strong>{m.name}</strong>
                    {m.role && <span className="muted small">{m.role}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ORGANISATEURS */}
      <Organisers title={t.organisers.title} empty={t.organisers.empty} />

      {/* PARTENAIRES */}
      <section className="section section--alt">
        <div className="container stack">
          <div className="section__head">
            <h2 className="h2">
              {t.partners.titleLight}
              <strong>{t.partners.titleBold}</strong>
            </h2>
            <Link className="btn btn--outline" href={`/${locale}/partenariats`}>
              {t.cta.partner}
            </Link>
          </div>
          <p className="text-muted">{t.partners.note}</p>
          {partners.docs.length > 0 ? (
            <ul className="partners">
              {partners.docs.map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
          ) : (
            // Aucun partenaire confirmé : on présente les catégories recherchées plutôt qu'un message d'attente
            <div className="sought">
              <h3 className="sought__title">{t.partners.sought}</h3>
              <ul className="tiers">
                {Object.entries(getPageDictionary(locale).partnerships.tiers).map(([k, label]) => (
                  <li key={k}>
                    <Link href={`/${locale}/partenariats`}>{label}</Link>
                  </li>
                ))}
              </ul>
              <p className="text-muted">{t.partners.soughtText}</p>
            </div>
          )}
        </div>
      </section>

      {/* ACTUALITÉS */}
      <section className="section">
        <div className="container stack">
          <div className="section__head">
            <h2 className="h2">
              <strong>{t.news.title}</strong>
            </h2>
            <Link className="link-arrow" href={`/${locale}/actualites`}>
              {t.news.all} <Arrow />
            </Link>
          </div>
          {news.docs.length > 0 ? (
            <ul className="news">
              {news.docs.map((n) => (
                <li key={n.id}>
                  <span className="label">{formatDate.format(new Date(n.publishedAt))}</span>
                  <Link href={`/${locale}/actualites/${n.slug}`}>{n.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="placeholder">{t.news.empty}</p>
          )}
        </div>
      </section>
    </>
  )
}
