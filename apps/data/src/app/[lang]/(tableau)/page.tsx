import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'

import { PROJECT_STATUSES, PROVINCES, SDGS, SECTORS } from '@scd/ui/reference'

import { AnimatedNumber } from '../../../components/AnimatedNumber'
import { BarChart, type BarRow } from '../../../components/BarChart'
import { DashboardNav } from '../../../components/DashboardNav'
import { Filters } from '../../../components/Filters'
import { FingerprintRings } from '../../../components/FingerprintRings'
import { Pagination } from '../../../components/Pagination'
import { ProjectCard } from '../../../components/ProjectCard'
import { ProvinceLocator, ProvinceMap, type ProvinceStat } from '../../../components/ProvinceMap'
import { SdgGrid } from '../../../components/SdgGrid'
import { applyFilters, PAGE_SIZE, parseFilters, type SearchParams } from '../../../lib/filters'
import {
  countLabel,
  formatAmountShort,
  formatInteger,
  fundingTotals,
  localized,
  provinceLabel,
  sdgLabel,
  sectorLabel,
  statusLabel,
} from '../../../lib/format'
import { dict, isLang, localPath, type Dict, type Lang } from '../../../lib/i18n'
import { getProjects, type Project } from '../../../lib/projects'

/** « 120 M USD publiés », « 40M USD + 3M EUR published » (devises jamais converties) */
function publishedFunding(projects: Project[], lang: Lang) {
  const { byCurrency } = fundingTotals(projects)
  const parts = (['USD', 'EUR', 'CDF'] as const)
    .filter((currency) => byCurrency[currency] > 0)
    .map((currency) => formatAmountShort(byCurrency[currency], currency, lang))
  return parts.length ? `${parts.join(' + ')} ${dict(lang).dashboard.published}` : null
}

function Intro({ t }: { t: Dict }) {
  return (
    <section className="intro">
      <FingerprintRings id="intro-rings" className="intro__rings" />
      <span className="eyebrow">{t.intro.eyebrow}</span>
      <h1>
        {t.intro.titleLight}
        <strong>{t.intro.titleBold}</strong>
      </h1>
      <p>{t.intro.text}</p>
    </section>
  )
}

function Method({ t, lang }: { t: Dict; lang: Lang }) {
  return (
    <section className="method" aria-labelledby="methode-titre">
      <h2 id="methode-titre">{t.method.title}</h2>
      <ul>
        {t.method.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        <Link href={localPath(lang, '/methodologie')}>{t.method.link}</Link>
      </p>
    </section>
  )
}

export default async function DataHome({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>
  searchParams: Promise<SearchParams>
}) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const t = dict(lang)
  const d = t.dashboard
  const filters = parseFilters(await searchParams)
  const { mode, projects } = await getProjects(lang)

  // Version pilote : tant qu'aucune fiche n'est validée (ou si l'API du site ne répond pas), rien
  // d'inventé ni d'alarmant : on explique ce qui sera publié et comment.
  if (mode === 'unavailable' || projects.length === 0) {
    return (
      <>
        <Intro t={t} />
        <section className="panel collecting" aria-labelledby="collecte-titre">
          <div className="collecting__text">
            <span className="eyebrow eyebrow--navy">{t.collecting.eyebrow}</span>
            <h2 id="collecte-titre">{t.collecting.title}</h2>
            <p>
              {mode === 'unavailable' ? '' : t.collecting.none}
              {t.collecting.text}
            </p>
            {mode === 'unavailable' && <p className="collecting__retry">{t.collecting.retry}</p>}
            <h3>{t.collecting.fieldsTitle}</h3>
            <ul className="fields">
              {t.collecting.fields.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </div>
          <ProvinceLocator label={t.collecting.mapLabel} />
        </section>
        <Method t={t} lang={lang} />
      </>
    )
  }

  const demo = mode === 'demo'
  const filtered = applyFilters(projects, filters)
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(filters.page, pageCount)
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const summary = countLabel(filtered.length, 'project', lang)

  // La carte montre toutes les provinces pour les autres filtres (secteur, avancement)
  const onMap = applyFilters(projects, filters, 'province')
  const stats: Record<string, ProvinceStat> = {}
  for (const province of PROVINCES) {
    const inProvince = onMap.filter((p) => p.province === province.id)
    if (inProvince.length) stats[province.id] = { count: inProvince.length, funding: publishedFunding(inProvince, lang) }
  }

  // La grille ODD montre tous les objectifs pour les autres filtres (secteur, province, avancement)
  const forSdgs = applyFilters(projects, filters, 'odd')
  const sdgCounts: Record<string, number> = {}
  for (const sdg of SDGS) sdgCounts[sdg.id] = forSdgs.filter((p) => p.sdgs.includes(sdg.id)).length

  const funding = fundingTotals(filtered)
  const otherCurrencies = (['EUR', 'CDF'] as const)
    .filter((currency) => funding.byCurrency[currency] > 0)
    .map((currency) => formatAmountShort(funding.byCurrency[currency], currency, lang))
  const provincesCovered = new Set(filtered.map((p) => p.province)).size
  const sectorsCovered = new Set(filtered.map((p) => p.sector)).size
  const activeFilters = [
    filters.secteur && sectorLabel(filters.secteur, lang),
    filters.province && provinceLabel(filters.province, lang),
    filters.odd && `${t.sdg.short} ${filters.odd}`,
    filters.statut && statusLabel(filters.statut, lang),
  ]
    .filter(Boolean)
    .join(' · ')

  const countRows = (list: readonly { id: string; label: string }[], key: 'sector' | 'status'): BarRow[] =>
    list.map((item) => {
      const value = filtered.filter((p) => p[key] === item.id).length
      return { id: item.id, label: item.label, value, display: formatInteger(value, lang) }
    })
  const fundingRows: BarRow[] = localized(SECTORS, lang).map((sector) => {
    const value = fundingTotals(filtered.filter((p) => p.sector === sector.id)).byCurrency.USD
    return { id: sector.id, label: sector.label, value, display: value ? formatAmountShort(value, 'USD', lang) : '—' }
  })
  const hasUsdFunding = fundingTotals(projects).byCurrency.USD > 0

  return (
    <>
      <Intro t={t} />
      <DashboardNav updatedLabel={d.updated(summary)}>
        <section className="panel" aria-label={d.filters}>
          <Filters
            lang={lang}
            values={{ secteur: filters.secteur, province: filters.province, odd: filters.odd, statut: filters.statut }}
          />
        </section>

        {demo && (
          <p className="demo-note" role="note">
            <strong>{d.demoNoteLead}</strong>
            {d.demoNote}
          </p>
        )}
        <dl className="totals">
          <div className="total">
            <dt>{d.projects}</dt>
            <dd>
              <AnimatedNumber value={filtered.length} text={formatInteger(filtered.length, lang)} locale={t.numberLocale} />
              <span className="total__note">{activeFilters || (demo ? d.allDemo : d.allPublished)}</span>
            </dd>
          </div>
          <div className="total">
            <dt>{d.provinces}</dt>
            <dd>
              <AnimatedNumber value={provincesCovered} text={formatInteger(provincesCovered, lang)} locale={t.numberLocale} />{' '}
              <span className="total__of">{d.of(26)}</span>
            </dd>
          </div>
          <div className="total">
            <dt>{d.sectors}</dt>
            <dd>
              <AnimatedNumber value={sectorsCovered} text={formatInteger(sectorsCovered, lang)} locale={t.numberLocale} />{' '}
              <span className="total__of">{d.of(9)}</span>
            </dd>
          </div>
          <div className="total total--amount">
            <dt>{d.funding}</dt>
            <dd>
              <AnimatedNumber
                value={funding.byCurrency.USD}
                text={formatAmountShort(funding.byCurrency.USD, 'USD', lang)}
                format="compact"
                suffix=" USD"
                locale={t.numberLocale}
              />
              <span className="total__note">
                {countLabel(funding.withAmount, 'sheet', lang)} {d.withAmount}
                {otherCurrencies.length ? d.notConverted(otherCurrencies.join(d.and)) : ''}
              </span>
            </dd>
          </div>
        </dl>

        <div className="overview">
          <section className="panel" aria-labelledby="carte-titre">
            <h2 id="carte-titre" className="panel__title">
              {d.byProvince}
            </h2>
            <ProvinceMap
              lang={lang}
              stats={stats}
              selected={filters.province}
              filters={{ secteur: filters.secteur, statut: filters.statut, odd: filters.odd }}
            />
          </section>
          <div className="overview__charts">
            <div className="panel">
              <BarChart title={d.bySector} rows={countRows(localized(SECTORS, lang), 'sector')} />
            </div>
            <div className="panel">
              <BarChart title={d.byStatus} rows={countRows(localized(PROJECT_STATUSES, lang), 'status')} />
            </div>
          </div>
        </div>

        <section className="panel" aria-labelledby="odd-titre">
          <div className="panel__head">
            <h2 id="odd-titre" className="panel__title">
              {d.bySdg}
            </h2>
            {filters.odd && <p className="panel__note">{sdgLabel(filters.odd, lang)}</p>}
          </div>
          <SdgGrid
            lang={lang}
            counts={sdgCounts}
            selected={filters.odd}
            filters={{ secteur: filters.secteur, province: filters.province, statut: filters.statut }}
          />
        </section>

        {hasUsdFunding && (
          <div className="panel">
            <BarChart title={d.fundingBySector} rows={fundingRows} />
          </div>
        )}

        <section id="projets" className="projects" aria-labelledby="projets-titre">
          <div className="projects__head">
            <h2 id="projets-titre">{d.listTitle}</h2>
            <p>
              {summary}
              {pageCount > 1 ? ` · ${d.pageOf(page, pageCount)}` : ''} · {d.newest}
            </p>
          </div>
          {items.length ? (
            <ul className="cards">
              {/* Chaque fiche a sa propre View Transition : celles qui restent glissent à leur nouvelle place,
                  les nouvelles apparaissent en fondu, les autres s'effacent. */}
              {items.map((project) => (
                <ViewTransition key={project.slug} enter="card-enter" exit="card-exit" update="card-move" default="none">
                  <li className="cards__item">
                    <ProjectCard project={project} demo={demo} lang={lang} />
                  </li>
                </ViewTransition>
              ))}
            </ul>
          ) : (
            <p className="empty">{d.empty}</p>
          )}
          <Pagination lang={lang} filters={filters} page={page} pageCount={pageCount} />
        </section>
      </DashboardNav>
      <Method t={t} lang={lang} />
    </>
  )
}
