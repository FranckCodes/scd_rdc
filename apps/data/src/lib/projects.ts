import { cache } from 'react'

import {
  PROJECT_STATUSES,
  PROVINCES,
  SDGS,
  SECTORS,
  type ProjectStatusId,
  type SdgId,
  type ProvinceId,
  type SectorId,
} from '@scd/ui/reference'

import { demoProjects } from './demo'
import type { Lang } from './i18n'

// Fiches projets publiées par SCD-RDC DATA.
// Source unique : l'API du site institutionnel (rubrique « Projets » de l'administration), qui ne livre
// au public que les fiches au statut « Confirmé ». DATA vérifie à nouveau ce statut et n'affiche un montant
// que s'il a été déclaré publiable : aucune donnée n'est inventée ni présentée comme validée sans l'être.

export type Currency = 'USD' | 'CDF' | 'EUR'

export type ProjectResult = { indicator: string; value: string; period: string | null; source: string }

export type Project = {
  slug: string
  title: string
  summary: string
  institution: string
  partners: string | null
  supervision: string | null
  sector: SectorId
  province: ProvinceId
  location: string | null
  objectives: string | null
  periodStart: string | null
  periodEnd: string | null
  targetPopulation: string | null
  status: ProjectStatusId
  /** Objectifs de développement durable déclarés par l'institution porteuse (peut être vide). */
  sdgs: SdgId[]
  /** Présent seulement si le montant a été validé et déclaré publiable par l'institution source. */
  funding: { amount: number; currency: Currency; source: string | null } | null
  results: ProjectResult[]
  dataSource: string
  updatedOn: string
  /** Langue des textes affichés : « fr » sur la version anglaise si la fiche n'a pas encore été traduite. */
  textLang: Lang
}

export type ProjectsData = { mode: 'api' | 'demo'; projects: Project[] } | { mode: 'unavailable'; projects: Project[] }

/**
 * Données d'illustration : 40 projets FICTIFS (intitulés « Projet fictif NN », institutions
 * « Institution fictive X ») qui montrent le fonctionnement de la plateforme.
 * - En local : forcées avec DATA_DEMO=1 (.env.local).
 * - En ligne : affichées seulement tant qu'AUCUNE fiche n'est validée (ou si l'API ne répond pas),
 *   avec un bandeau, une étiquette sur chaque fiche et sans indexation. Dès la première fiche
 *   validée, elles disparaissent d'elles-mêmes. DATA_ILLUSTRATION=0 les coupe complètement.
 */
export const isLocalDemo = process.env.DATA_DEMO === '1' && !process.env.VERCEL && !process.env.VERCEL_ENV
const illustrationAllowed = process.env.DATA_ILLUSTRATION !== '0'

const API_BASE = (process.env.SITE_API_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
)

const sectorIds = new Set<string>(SECTORS.map((s) => s.id))
const provinceIds = new Set<string>(PROVINCES.map((p) => p.id))
const statusIds = new Set<string>(PROJECT_STATUSES.map((s) => s.id))
const sdgIds = new Set<string>(SDGS.map((s) => s.id))
const currencies = new Set<string>(['USD', 'CDF', 'EUR'])

type Doc = Record<string, unknown>

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null)

/** Contrôle chaque fiche reçue : une fiche incomplète ou non confirmée n'est jamais affichée. */
function normalize(doc: Doc): Project | null {
  if (doc.validationStatus !== 'confirme') return null
  const slug = text(doc.slug)
  const title = text(doc.title)
  const summary = text(doc.summary)
  const institution = text(doc.institution)
  const dataSource = text(doc.dataSource)
  const updatedOn = text(doc.updatedOn)
  const sector = text(doc.sector)
  const province = text(doc.province)
  const status = text(doc.status)
  if (!slug || !title || !summary || !institution || !dataSource || !updatedOn) return null
  if (!sector || !sectorIds.has(sector) || !province || !provinceIds.has(province)) return null
  if (!status || !statusIds.has(status)) return null

  const amount = typeof doc.amount === 'number' ? doc.amount : Number(doc.amount)
  const currency = text(doc.currency) ?? 'USD'
  const funding =
    doc.fundingPublishable === true && Number.isFinite(amount) && amount > 0 && currencies.has(currency)
      ? { amount, currency: currency as Currency, source: text(doc.fundingSource) }
      : null

  const results = Array.isArray(doc.results)
    ? doc.results.flatMap((row) => {
        if (!row || typeof row !== 'object') return []
        const r = row as Doc
        const indicator = text(r.indicator)
        const value = text(r.value)
        const source = text(r.source)
        return indicator && value && source ? [{ indicator, value, source, period: text(r.period) }] : []
      })
    : []

  return {
    slug,
    title,
    summary,
    institution,
    partners: text(doc.partners),
    supervision: text(doc.supervision),
    sector: sector as SectorId,
    province: province as ProvinceId,
    location: text(doc.location),
    objectives: text(doc.objectives),
    periodStart: text(doc.periodStart),
    periodEnd: text(doc.periodEnd),
    targetPopulation: text(doc.targetPopulation),
    status: status as ProjectStatusId,
    sdgs: Array.isArray(doc.sdgs)
      ? SDGS.filter((s) => (doc.sdgs as unknown[]).some((v) => String(v) === s.id && sdgIds.has(s.id))).map((s) => s.id)
      : [],
    funding,
    results,
    dataSource,
    updatedOn,
    textLang: 'fr',
  }
}

/**
 * Version anglaise d'une fiche : chaque texte traduit dans l'administration remplace le français ;
 * un texte non traduit reste en français (jamais de traduction automatique d'une donnée validée).
 */
function withEnglish(project: Project, doc: Doc | undefined): Project {
  if (!doc) return project
  const title = text(doc.title)
  const summary = text(doc.summary)
  const rows = Array.isArray(doc.results) ? (doc.results as Doc[]) : []
  return {
    ...project,
    title: title ?? project.title,
    summary: summary ?? project.summary,
    objectives: text(doc.objectives) ?? project.objectives,
    targetPopulation: text(doc.targetPopulation) ?? project.targetPopulation,
    results: project.results.map((result, i) => ({
      ...result,
      indicator: (rows[i] && typeof rows[i] === 'object' && text(rows[i].indicator)) || result.indicator,
    })),
    textLang: title && summary ? 'en' : 'fr',
  }
}

async function fetchDocs(locale: Lang): Promise<Doc[]> {
  const query = new URLSearchParams({
    'where[validationStatus][equals]': 'confirme',
    depth: '0',
    locale,
    pagination: 'false',
  })
  // En anglais, aucun repli vers le français côté API : on sait ainsi ce qui est réellement traduit.
  if (locale !== 'fr') query.set('fallback-locale', 'none')
  const response = await fetch(`${API_BASE}/api/projects?${query}`, {
    headers: { Accept: 'application/json' },
    // Une fiche validée dans l'administration apparaît sur DATA en 5 minutes au plus.
    next: { revalidate: 300, tags: ['projects'] },
  })
  if (!response.ok) throw new Error(`API des projets : réponse ${response.status}`)
  const body = (await response.json()) as { docs?: unknown }
  if (!Array.isArray(body.docs)) throw new Error('API des projets : réponse inattendue')
  return body.docs.filter((doc): doc is Doc => Boolean(doc) && typeof doc === 'object')
}

async function fetchValidatedProjects(lang: Lang): Promise<Project[]> {
  const projects = (await fetchDocs('fr')).flatMap((doc) => {
    const project = normalize(doc)
    return project ? [project] : []
  })
  if (lang === 'fr' || projects.length === 0) return projects
  const english = new Map((await fetchDocs('en')).map((doc) => [text(doc.slug), doc]))
  return projects.map((project) => withEnglish(project, english.get(project.slug)))
}

const byMostRecent = (a: Project, b: Project) =>
  b.updatedOn.localeCompare(a.updatedOn) || a.slug.localeCompare(b.slug)

/** Toutes les fiches publiables, de la plus récemment mise à jour à la plus ancienne (mémorisé par requête). */
export const getProjects = cache(async (lang: Lang): Promise<ProjectsData> => {
  const illustration = (): ProjectsData => ({ mode: 'demo', projects: [...demoProjects(lang)].sort(byMostRecent) })
  if (isLocalDemo) return illustration()
  try {
    const projects = (await fetchValidatedProjects(lang)).sort(byMostRecent)
    if (projects.length === 0 && illustrationAllowed) return illustration()
    return { mode: 'api', projects }
  } catch (error) {
    console.error('[SCD-RDC DATA] Fiches projets indisponibles :', error)
    return illustrationAllowed ? illustration() : { mode: 'unavailable', projects: [] }
  }
})
