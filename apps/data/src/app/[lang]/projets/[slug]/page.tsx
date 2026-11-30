import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type React from 'react'

import { SDGS, sdgIcon } from '@scd/ui/reference'

import { ProvinceLocator } from '../../../../components/ProvinceMap'
import {
  formatAmountFull,
  formatDate,
  formatPeriod,
  provinceLabel,
  sdgLabel,
  sectorLabel,
  statusLabel,
} from '../../../../lib/format'
import { dict, isLang, LANGS, localPath, type Lang } from '../../../../lib/i18n'
import { getProjects } from '../../../../lib/projects'

// Fiche projet (TDR §9) : tous les champs publiables, la source, la date de mise à jour
// et le statut de validation. Régénérée au plus toutes les 5 minutes.
export const revalidate = 300

type Params = { params: Promise<{ lang: string; slug: string }> }

async function findProject(lang: string, slug: string) {
  if (!isLang(lang)) return { lang: 'fr' as Lang, demo: false, project: undefined }
  const { mode, projects } = await getProjects(lang)
  return { lang, demo: mode === 'demo', project: projects.find((p) => p.slug === slug) }
}

export async function generateStaticParams() {
  const all = await Promise.all(
    LANGS.map(async (lang) => (await getProjects(lang)).projects.map((project) => ({ lang, slug: project.slug }))),
  )
  return all.flat()
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang: raw, slug } = await params
  const { project } = await findProject(raw, slug)
  // Appelé ici aussi : pour les robots d'indexation, les métadonnées sont résolues avant l'envoi de la page,
  // ce qui permet de répondre un vrai 404 (les navigateurs reçoivent la page « introuvable » en noindex).
  if (!project) notFound()
  return {
    title: project.title,
    description: project.summary,
    alternates: { languages: { fr: `/projets/${slug}`, en: `/en/projets/${slug}` } },
    ...(project.slug.startsWith('demo-') ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function ProjectPage({ params }: Params) {
  const { lang: raw, slug } = await params
  const { lang, demo, project } = await findProject(raw, slug)
  if (!project) notFound()

  const t = dict(lang).fiche
  // Textes non encore traduits par l'institution source : affichés en français, signalés comme tels.
  const textLang = project.textLang !== lang ? project.textLang : undefined
  const period = formatPeriod(project, lang)
  const province = provinceLabel(project.province, lang)
  const facts: [string, React.ReactNode][] = [
    [
      t.status,
      <span key="status" className="chip" data-status={project.status}>
        {statusLabel(project.status, lang)}
      </span>,
    ],
    [t.period, period ?? t.notSpecified],
    [t.location, project.location ? `${province} · ${project.location}` : province],
    [t.population, project.targetPopulation ? <span lang={textLang}>{project.targetPopulation}</span> : t.notSpecified],
    [
      t.amount,
      project.funding ? (
        <span key="amount" className="facts__amount">
          {formatAmountFull(project.funding.amount, project.funding.currency, lang)}
        </span>
      ) : (
        t.notPublished
      ),
    ],
  ]
  if (project.funding) facts.push([t.fundingSource, project.funding.source ?? t.notSpecified])
  if (project.partners) facts.push([t.partners, project.partners])
  if (project.supervision) facts.push([t.supervision, project.supervision])

  return (
    <article className="fiche">
      <p className="back">
        <Link href={localPath(lang, '/')}>
          <span aria-hidden="true">←</span> {t.back}
        </Link>
      </p>

      <header className="fiche__head">
        <span className="eyebrow">
          {sectorLabel(project.sector, lang)} · {province}
        </span>
        <h1 lang={textLang}>{project.title}</h1>
        <p className="fiche__institution">{project.institution}</p>
        <p className="fiche__badges">
          {demo ? <span className="tag tag--demo">{t.demo}</span> : <span className="tag tag--ok">{t.validated}</span>}
          <span>{dict(lang).card.updatedOn(formatDate(project.updatedOn, lang))}</span>
        </p>
        {textLang && <p className="fiche__notice">{t.frenchOnly}</p>}
      </header>

      <div className="fiche__grid">
        <div className="fiche__main">
          <section className="panel" aria-labelledby="resume-titre">
            <h2 id="resume-titre">{t.summary}</h2>
            <p className="prose" lang={textLang}>
              {project.summary}
            </p>
          </section>
          {project.sdgs.length > 0 && (
            <section className="panel" aria-labelledby="odd-fiche-titre">
              <h2 id="odd-fiche-titre">{t.sdgs}</h2>
              <ul className="fiche__sdgs">
                {SDGS.filter((s) => project.sdgs.includes(s.id)).map((s) => (
                  <li key={s.id}>
                    <a href={localPath(lang, `/?odd=${s.id}#odd-titre`)} title={t.sdgLinkTitle}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sdgIcon(s.id, lang)} alt="" width={88} height={88} loading="lazy" decoding="async" />
                      <span>
                        <strong>
                          {dict(lang).sdg.short} {s.id}
                        </strong>{' '}
                        {s[lang]}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {project.objectives && (
            <section className="panel" aria-labelledby="objectifs-titre">
              <h2 id="objectifs-titre">{t.objectives}</h2>
              <p className="prose" lang={textLang}>
                {project.objectives}
              </p>
            </section>
          )}
          <section className="panel" aria-labelledby="resultats-titre">
            <h2 id="resultats-titre">{t.results}</h2>
            {project.results.length ? (
              <div className="table-scroll">
                <table className="results">
                  <thead>
                    <tr>
                      <th scope="col">{t.indicator}</th>
                      <th scope="col">{t.value}</th>
                      <th scope="col">{t.period}</th>
                      <th scope="col">{t.source}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.results.map((result, i) => (
                      <tr key={`${result.indicator}-${i}`}>
                        <th scope="row" lang={textLang}>
                          {result.indicator}
                        </th>
                        <td>{result.value}</td>
                        <td>{result.period ?? '—'}</td>
                        <td>{result.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">{t.noResults}</p>
            )}
          </section>
        </div>

        <aside className="fiche__aside" aria-label={t.keyInfo}>
          <div className="panel">
            <dl className="facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="panel locator-panel">
            <ProvinceLocator province={project.province} label={t.locator(province)} />
            <p className="muted small">{province}</p>
          </div>
          <p className="fiche__source">
            {t.sourceLine(project.dataSource, demo ? t.statusDemo : t.statusOk)}
          </p>
        </aside>
      </div>
    </article>
  )
}
