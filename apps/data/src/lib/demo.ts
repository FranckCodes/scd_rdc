import { SECTORS, type ProjectStatusId, type ProvinceId, type SdgId, type SectorId } from '@scd/ui/reference'

import type { Lang } from './i18n'
import type { Currency, Project } from './projects'

// ⚠ DONNÉES D'ILLUSTRATION (voir getProjects dans projects.ts) : affichées en ligne seulement tant qu'aucune fiche n'est validée.
// Projets 100 % FICTIFS : intitulés, institutions, montants et résultats sont inventés pour tester
// l'interface. Ils ne décrivent aucun projet réel et sont toujours signalés comme tels à l'écran.

const ACTIVITIES_FR: Record<SectorId, string[]> = {
  infrastructures: ['Réhabilitation de routes de desserte agricole', 'Construction d’un pont', 'Aménagement de la voirie urbaine'],
  energie: ['Mini-réseau solaire', 'Électrification rurale', 'Petite centrale hydroélectrique'],
  'capital-humain': ['Formation professionnelle des jeunes', 'Construction d’écoles primaires', 'Alphabétisation des adultes'],
  climat: ['Reboisement communautaire', 'Gestion durable des forêts', 'Adaptation aux inondations'],
  agriculture: ['Appui aux coopératives agricoles', 'Filière manioc', 'Irrigation de petits périmètres'],
  industrie: ['Appui aux PME de transformation', 'Zone d’activités artisanales', 'Atelier de transformation du café'],
  sante: ['Renforcement des centres de santé', 'Vaccination de routine', 'Santé maternelle et infantile'],
  territoires: ['Appui à la décentralisation', 'Modernisation de l’état civil', 'Plan local d’aménagement'],
  culture: ['Valorisation du patrimoine', 'Industries culturelles et créatives', 'Centre culturel communautaire'],
}

// Mêmes activités, dans le même ordre, pour la version anglaise (le tirage reste identique).
const ACTIVITIES_EN: Record<SectorId, string[]> = {
  infrastructures: ['Rehabilitation of rural feeder roads', 'Bridge construction', 'Urban road improvements'],
  energie: ['Solar mini-grid', 'Rural electrification', 'Small hydropower plant'],
  'capital-humain': ['Vocational training for young people', 'Primary school construction', 'Adult literacy'],
  climat: ['Community reforestation', 'Sustainable forest management', 'Flood adaptation'],
  agriculture: ['Support to farming cooperatives', 'Cassava value chain', 'Small-scale irrigation'],
  industrie: ['Support to processing SMEs', 'Craft business park', 'Coffee processing workshop'],
  sante: ['Strengthening health centres', 'Routine immunisation', 'Maternal and child health'],
  territoires: ['Support to decentralisation', 'Civil registry modernisation', 'Local land-use plan'],
  culture: ['Heritage promotion', 'Cultural and creative industries', 'Community cultural centre'],
}

const TEXT = {
  fr: {
    title: (n: string, activity: string) => `Projet fictif ${n} · ${activity}`,
    summary:
      'Donnée d’illustration : fiche fictive qui montre le fonctionnement de SCD-RDC DATA. Elle ne décrit aucun ' +
      'projet réel et sera remplacée par les fiches validées par les institutions porteuses.',
    institution: (x: string) => `Institution fictive ${x}`,
    partner: (x: number) => `Partenaire fictif ${x}`,
    supervision: 'Ministère fictif de tutelle',
    location: 'Territoire fictif',
    objectives: 'Objectifs fictifs : illustrer la présentation d’une fiche complète (TDR §9).',
    population: (x: number) => `${x} 000 personnes (fictif)`,
    donor: (x: string) => `Bailleur fictif ${x}`,
    indicator: (x: number) => `Indicateur fictif ${x}`,
    resultSource: 'Illustration',
    dataSource: 'Données d’illustration (fictives)',
  },
  en: {
    title: (n: string, activity: string) => `Fictitious project ${n} · ${activity}`,
    summary:
      'Illustrative data: a fictitious sheet showing how SCD-RDC DATA works. It does not describe any real ' +
      'project and will be replaced by sheets validated by the implementing institutions.',
    institution: (x: string) => `Fictitious institution ${x}`,
    partner: (x: number) => `Fictitious partner ${x}`,
    supervision: 'Fictitious supervising ministry',
    location: 'Fictitious territory',
    objectives: 'Fictitious objectives: illustrating how a complete project sheet is presented (ToR §9).',
    population: (x: number) => `${x},000 people (fictitious)`,
    donor: (x: string) => `Fictitious donor ${x}`,
    indicator: (x: number) => `Fictitious indicator ${x}`,
    resultSource: 'Illustration',
    dataSource: 'Illustrative data (fictitious)',
  },
}

// Répartition volontairement inégale (et 9 provinces sans projet) pour voir toutes les teintes de la carte.
const PLAN: [ProvinceId, number][] = [
  ['kinshasa', 6],
  ['nord-kivu', 4],
  ['sud-kivu', 4],
  ['haut-katanga', 4],
  ['kongo-central', 3],
  ['ituri', 3],
  ['kasai-central', 2],
  ['tshopo', 2],
  ['equateur', 2],
  ['lualaba', 2],
  ['kwilu', 2],
  ['kasai-oriental', 1],
  ['maniema', 1],
  ['tanganyika', 1],
  ['mai-ndombe', 1],
  ['sankuru', 1],
  ['haut-uele', 1],
]

// ODD plausibles par secteur, pour la démonstration seulement (fictif).
const DEMO_SDGS: Record<SectorId, SdgId[]> = {
  infrastructures: ['9', '11'],
  energie: ['7', '13'],
  'capital-humain': ['4', '8', '5'],
  climat: ['13', '15'],
  agriculture: ['2', '15', '1'],
  industrie: ['9', '8'],
  sante: ['3', '6'],
  territoires: ['11', '16'],
  culture: ['4', '11'],
}

const STATUS_POOL: ProjectStatusId[] = [
  'annonce',
  'en-preparation',
  'finance',
  'en-execution',
  'en-execution',
  'en-execution',
  'acheve',
  'cloture',
]

// Générateur pseudo-aléatoire à graine fixe : la démonstration est identique à chaque lancement.
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function buildDemoProjects(lang: Lang): Project[] {
  const t = TEXT[lang]
  const activities = lang === 'en' ? ACTIVITIES_EN : ACTIVITIES_FR
  const rand = seeded(2027)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]
  const provinces = PLAN.flatMap(([province, count]) => Array.from({ length: count }, () => province))

  return provinces.map((province, index) => {
    const n = String(index + 1).padStart(2, '0')
    const sector = pick(SECTORS).id
    const startYear = 2022 + Math.floor(rand() * 4)
    const startMonth = 1 + Math.floor(rand() * 12)
    const duration = 2 + Math.floor(rand() * 4)
    const hasFunding = rand() < 0.75
    const amount = Math.round((0.4 + rand() * rand() * 80) * 10) * 100_000
    const currency: Currency = index % 13 === 5 ? 'EUR' : 'USD'
    const updatedMonth = rand() < 0.5 ? 10 : 11
    const updatedDay = 1 + Math.floor(rand() * 20)

    return {
      slug: `demo-${n}`,
      title: t.title(n, pick(activities[sector])),
      summary: t.summary,
      institution: t.institution(pick(['A', 'B', 'C', 'D', 'E', 'F'])),
      partners: rand() < 0.6 ? t.partner(1 + Math.floor(rand() * 5)) : null,
      supervision: rand() < 0.5 ? t.supervision : null,
      sector,
      province,
      location: rand() < 0.5 ? t.location : null,
      objectives: t.objectives,
      periodStart: `${startYear}-${String(startMonth).padStart(2, '0')}-01T12:00:00.000Z`,
      periodEnd: `${startYear + duration}-${String(startMonth).padStart(2, '0')}-01T12:00:00.000Z`,
      targetPopulation: rand() < 0.7 ? t.population((1 + Math.floor(rand() * 40)) * 5) : null,
      status: pick(STATUS_POOL),
      sdgs: [
        ...DEMO_SDGS[sector].filter((_, i) => i === 0 || rand() < 0.5),
        ...(rand() < 0.3 ? (['17'] as SdgId[]) : []),
      ],
      funding: hasFunding ? { amount, currency, source: t.donor(pick(['A', 'B', 'C'])) } : null,
      results:
        rand() < 0.6
          ? [
              { indicator: t.indicator(1), value: String(10 + Math.floor(rand() * 90)), period: '2026', source: t.resultSource },
              { indicator: t.indicator(2), value: `${Math.floor(rand() * 100)} %`, period: null, source: t.resultSource },
            ]
          : [],
      dataSource: t.dataSource,
      textLang: lang,
      updatedOn: `2026-${updatedMonth}-${String(updatedDay).padStart(2, '0')}T12:00:00.000Z`,
    }
  })
}

const DEMO = { fr: buildDemoProjects('fr'), en: buildDemoProjects('en') }
export const demoProjects = (lang: Lang): Project[] => DEMO[lang]
