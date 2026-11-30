import { PROJECT_STATUSES, PROVINCES, SDGS, SECTORS } from '@scd/ui/reference'

import { dict, type Lang } from './i18n'
import type { Currency, Project } from './projects'

// Formats par langue (français : espaces insécables ; anglais britannique) et libellés des listes de référence.

type Labelled = { id: string; label: string; en?: string }

const findLabel = (list: readonly Labelled[], id: string, lang: Lang) => {
  const item = list.find((entry) => entry.id === id)
  if (!item) return id
  return lang === 'en' ? (item.en ?? item.label) : item.label
}

/** Liste de référence avec le libellé dans la langue demandée (pour les menus et graphiques). */
export const localized = (list: readonly Labelled[], lang: Lang) =>
  list.map((item) => ({ id: item.id, label: lang === 'en' ? (item.en ?? item.label) : item.label }))

export const sectorLabel = (id: string, lang: Lang) => findLabel(SECTORS, id, lang)
export const provinceLabel = (id: string, lang: Lang) => findLabel(PROVINCES, id, lang)
export const statusLabel = (id: string, lang: Lang) => findLabel(PROJECT_STATUSES, id, lang)
/** « ODD 7 — Énergie propre et d’un coût abordable », « SDG 7 — Affordable and clean energy » */
export const sdgLabel = (id: string, lang: Lang) => {
  const sdg = SDGS.find((s) => s.id === id)
  return `${dict(lang).sdg.short} ${id} — ${sdg ? sdg[lang] : ''}`
}

const formats = (lang: Lang) => {
  const { intlLocale: locale, numberLocale } = dict(lang)
  return {
    integer: new Intl.NumberFormat(numberLocale),
    compact: new Intl.NumberFormat(numberLocale, { notation: 'compact', maximumFractionDigits: 1 }),
    // Dates saisies à Kinshasa : affichées dans ce fuseau pour ne jamais décaler un mois ou un jour.
    monthYear: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'Africa/Kinshasa' }),
    fullDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Kinshasa' }),
  }
}
const FORMATS = { fr: formats('fr'), en: formats('en') }

export const formatInteger = (value: number, lang: Lang) => FORMATS[lang].integer.format(value)

/** Montant abrégé : « 12,5 M USD » / « 12.5M USD ». */
export const formatAmountShort = (amount: number, currency: Currency, lang: Lang) =>
  `${FORMATS[lang].compact.format(amount)} ${currency}`

/** Montant exact : « 12 500 000 USD » / « 12,500,000 USD ». */
export const formatAmountFull = (amount: number, currency: Currency, lang: Lang) =>
  `${FORMATS[lang].integer.format(Math.round(amount))} ${currency}`

/**
 * « 1 projet / 2 projets » (français : pluriel à partir de 2) ;
 * « 1 project / 0 projects » (anglais : singulier pour 1 seulement).
 */
export const countLabel = (value: number, noun: 'project' | 'sheet', lang: Lang) => {
  const [one, many] = dict(lang).count[noun]
  const plural = lang === 'fr' ? value >= 2 : value !== 1
  return `${formatInteger(value, lang)} ${plural ? many : one}`
}

export const formatMonth = (iso: string, lang: Lang) => FORMATS[lang].monthYear.format(new Date(iso))
export const formatDate = (iso: string, lang: Lang) => FORMATS[lang].fullDate.format(new Date(iso))

export function formatPeriod(project: Pick<Project, 'periodStart' | 'periodEnd'>, lang: Lang) {
  const { periodStart, periodEnd } = project
  const t = dict(lang).period
  if (periodStart && periodEnd) return `${formatMonth(periodStart, lang)} – ${formatMonth(periodEnd, lang)}`
  if (periodStart) return t.since(formatMonth(periodStart, lang))
  if (periodEnd) return t.until(formatMonth(periodEnd, lang))
  return null
}

/** Totaux des montants publiés, par devise (jamais convertis d'une devise à l'autre). */
export function fundingTotals(projects: Project[]) {
  const byCurrency: Record<Currency, number> = { USD: 0, CDF: 0, EUR: 0 }
  let withAmount = 0
  for (const p of projects) {
    if (!p.funding) continue
    byCurrency[p.funding.currency] += p.funding.amount
    withAmount += 1
  }
  return { byCurrency, withAmount }
}
