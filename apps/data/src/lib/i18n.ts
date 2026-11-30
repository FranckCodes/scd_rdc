// Langues de SCD-RDC DATA : le français à la racine (data.scd-rdc.org/…), l'anglais sous /en.
// Les adresses françaises existantes ne changent pas ; /fr/… redirige vers elles (voir proxy.ts).

export const LANGS = ['fr', 'en'] as const
export type Lang = (typeof LANGS)[number]

export const isLang = (value: unknown): value is Lang => value === 'fr' || value === 'en'

/** Adresse d'une page de DATA dans une langue : « /projets/x » en français, « /en/projets/x » en anglais. */
export function localPath(lang: Lang, path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (lang === 'fr') return clean
  if (clean === '/') return '/en'
  if (clean.startsWith('/?') || clean.startsWith('/#')) return `/en${clean.slice(1)}`
  return `/en${clean}`
}

/** Le site institutionnel existe en 5 langues : les liens de DATA pointent vers la même langue. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
export const siteHref = (lang: Lang, path = '') => `${SITE_URL}/${lang}${path}`

const fr = {
  htmlLang: 'fr',
  intlLocale: 'fr-FR',
  numberLocale: 'fr-FR',
  meta: {
    description:
      'Qui finance quoi, où, pour qui ? Le portefeuille de la coopération au développement en RDC, province par province.',
  },
  skip: 'Aller au contenu',
  banner: {
    lead: 'Données d’illustration :',
    before: 'les projets, institutions et montants affichés sont',
    strong: 'fictifs',
    after:
      '. Ils montrent le fonctionnement de la plateforme et seront remplacés par les fiches validées par les institutions porteuses.',
  },
  topbar: { home: 'SCD-RDC DATA, accueil', back: 'Site de la SCD-RDC', langLabel: 'Langue', otherLang: 'English', otherLangShort: 'EN' },
  footer: {
    about:
      'Semaine de la Coopération au Développement en RDC. Les fiches sont publiées après validation par les institutions sources.',
    map: 'Fond de carte : geoBoundaries, © contributeurs OpenStreetMap (ODbL 1.0).',
    methodology: 'Méthodologie',
    legal: 'Mentions légales',
    privacy: 'Confidentialité',
    accessibility: 'Accessibilité',
  },
  intro: {
    eyebrow: 'SCD-RDC DATA · Version pilote',
    titleLight: 'Qui finance quoi, où, ',
    titleBold: 'pour qui ?',
    text: 'Le portefeuille de la coopération au développement en RDC, province par province. Seules les fiches validées par les institutions sources sont publiées.',
  },
  method: {
    title: 'Comment lire ces données',
    items: [
      'Une fiche n’est publiée qu’après validation par l’institution qui l’a fournie. Elle indique toujours sa source et sa date de mise à jour.',
      'Les montants n’apparaissent que si l’institution les a déclarés publiables. Ils restent dans leur devise d’origine, sans conversion.',
      'La carte compte les projets selon leur province de rattachement (26 provinces, découpage de 2015).',
      'Les objectifs de développement durable (ODD) d’une fiche sont ceux que déclare l’institution porteuse ; une fiche peut en compter plusieurs.',
    ],
    link: 'Lire la méthodologie complète',
  },
  collecting: {
    eyebrow: 'Version pilote · données en cours de validation',
    title: 'Les premières fiches arrivent',
    none: 'Aucune fiche n’a encore été validée. ',
    text: 'Les fiches sont publiées au fur et à mesure de leur validation par les institutions porteuses ; chaque province se colorera alors sur la carte.',
    retry: 'Si vous cherchez une fiche déjà publiée, merci de réessayer dans quelques minutes.',
    fieldsTitle: 'Contenu d’une fiche projet',
    fields: [
      'Intitulé et résumé public',
      'Institution porteuse, partenaires, tutelle',
      'Secteur, province / territoire, ODD concernés',
      'Objectifs, période, population cible',
      'Montant et source (si validés et publiables)',
      'Statut : annoncé → clôturé',
      'Résultats et indicateurs',
      'Source, date de mise à jour, statut de validation',
    ],
    mapLabel: 'Carte des 26 provinces de la République démocratique du Congo',
  },
  dashboard: {
    filters: 'Filtres',
    demoNoteLead: 'Données d’illustration',
    demoNote:
      ' : les chiffres, la carte et les graphiques ci-dessous sont calculés sur des projets fictifs. Ils ne décrivent pas la coopération réelle en RDC.',
    projects: 'Projets',
    allPublished: 'Toutes les fiches publiées',
    allDemo: 'Fiches fictives d’illustration',
    provinces: 'Provinces couvertes',
    sectors: 'Secteurs',
    of: (n: number) => `sur ${n}`,
    funding: 'Financements publiés',
    withAmount: 'avec montant publié',
    notConverted: (list: string) => `, plus ${list} non convertis`,
    and: ' et ',
    published: 'publiés',
    byProvince: 'Projets par province',
    bySector: 'Projets par secteur',
    byStatus: 'Avancement des projets',
    bySdg: 'Projets par objectif de développement durable',
    fundingBySector: 'Financements publiés par secteur (USD)',
    listTitle: 'Fiches projets',
    pageOf: (page: number, count: number) => `page ${page} sur ${count}`,
    newest: 'les plus récentes d’abord',
    empty: 'Aucun projet ne correspond à ces filtres.',
    updated: (summary: string) => `Résultats mis à jour : ${summary}.`,
  },
  filters: {
    sector: 'Secteur',
    allSectors: 'Tous les secteurs',
    province: 'Province',
    allProvinces: 'Toutes les provinces',
    sdg: 'Objectif (ODD)',
    allSdgs: 'Tous les ODD',
    status: 'Avancement',
    allStatuses: 'Tous les statuts',
    submit: 'Filtrer',
    reset: 'Réinitialiser',
  },
  pagination: { label: 'Pages de résultats', prev: 'Précédent', next: 'Suivant', status: (p: number, c: number) => `Page ${p} sur ${c}` },
  sdg: {
    short: 'ODD',
    legend:
      'Le chiffre indique le nombre de fiches liées à chaque objectif, selon la déclaration de l’institution porteuse. Une fiche peut contribuer à plusieurs objectifs. Icônes : Nations Unies.',
    activeFilter: '(filtre actif, cliquer pour le retirer)',
    none: 'aucun projet',
  },
  map: {
    reset: 'Toute la RDC',
    legend: 'Nombre de projets',
    none: 'Aucun',
    creditLead: 'Fond de carte :',
    creditOsm: 'contributeurs OpenStreetMap',
    help: 'Utilisez les flèches pour parcourir les provinces, puis Entrée pour afficher leurs projets.',
  },
  card: {
    demo: 'Illustration · fictif',
    validated: 'Fiche validée',
    updatedOn: (date: string) => `Mise à jour le ${date}`,
    noAmount: 'Montant non publié',
    sdgs: 'Objectifs de développement durable',
    frenchOnly: 'En français',
  },
  fiche: {
    back: 'Tous les projets',
    demo: 'Donnée d’illustration · fiche fictive',
    validated: 'Fiche validée',
    frenchOnly: '',
    summary: 'Résumé',
    sdgs: 'Objectifs de développement durable',
    sdgLinkTitle: 'Voir toutes les fiches liées à cet objectif',
    objectives: 'Objectifs',
    results: 'Résultats et indicateurs',
    indicator: 'Indicateur',
    value: 'Valeur',
    period: 'Période',
    source: 'Source',
    noResults: 'Aucun résultat publié pour le moment.',
    keyInfo: 'Informations clés',
    status: 'Avancement',
    location: 'Localisation',
    population: 'Population cible',
    amount: 'Montant',
    notSpecified: 'Non précisée',
    notPublished: 'Non publié',
    fundingSource: 'Source de financement',
    partners: 'Partenaires',
    supervision: 'Tutelle',
    locator: (province: string) => `Carte de situation : ${province}`,
    sourceLine: (source: string, status: string) => `Source de la fiche : ${source}. Statut : ${status}.`,
    statusDemo: 'donnée d’illustration, fiche fictive',
    statusOk: 'confirmé',
  },
  notFound: { title: 'Fiche introuvable', text: 'Cette fiche n’existe pas ou n’est plus publiée.', back: 'Tous les projets' },
  loading: 'Chargement des projets…',
  period: { since: (m: string) => `depuis ${m}`, until: (m: string) => `jusqu’en ${m}` },
  count: { project: ['projet', 'projets'], sheet: ['fiche', 'fiches'] } as Record<string, [string, string]>,
  methodology: {
    metaTitle: 'Méthodologie',
    metaDescription:
      'Comment SCD-RDC DATA collecte, vérifie, publie et met à jour les fiches projets de la coopération au développement en RDC.',
    titleLight: 'Méthodologie : ',
    titleBold: 'collecte, vérification, mise à jour',
    intro:
      'Qui finance quoi, où, pour qui ? Pour répondre sans jamais inventer ni présenter comme vérifiée une donnée qui ne l’est pas, chaque fiche suit le même parcours.',
    steps: [
      {
        title: '1. Collecte',
        text: [
          'Les fiches sont fournies par les institutions porteuses des projets (ministères, agences, partenaires techniques et financiers) ou saisies par l’équipe SCD-RDC à partir de leurs documents officiels.',
          'Chaque fiche suit les champs minimaux des termes de référence : intitulé, résumé, institution, secteur, province, objectifs, période, population cible, statut d’avancement, résultats, objectifs de développement durable concernés.',
          'Aucune donnée personnelle ou sensible n’est collectée.',
        ],
      },
      {
        title: '2. Vérification',
        text: [
          'Une fiche reste « en attente » tant que l’institution source ne l’a pas validée. Seul un compte validateur de l’équipe peut la passer au statut « Confirmé ».',
          'Chaque fiche indique obligatoirement sa source et sa date de mise à jour.',
          'Le montant et la source de financement ne sont affichés que si l’institution a autorisé leur publication par écrit. Les montants restent dans leur devise d’origine, sans conversion ni arrondi.',
        ],
      },
      {
        title: '3. Publication',
        text: [
          'Seules les fiches au statut « Confirmé » sont publiées ; la plateforme le vérifie une seconde fois à l’affichage.',
          'Une fiche validée apparaît sur SCD-RDC DATA en cinq minutes au plus.',
          'La carte compte les projets selon leur province de rattachement (26 provinces, découpage de 2015). Les objectifs de développement durable sont ceux que déclare l’institution porteuse.',
        ],
      },
      {
        title: '4. Mise à jour et corrections',
        text: [
          'Les institutions sont invitées à actualiser leurs fiches au moins à chaque édition de la SCD-RDC.',
          'Une fiche repassée « en attente » (erreur, information à revoir) disparaît de la plateforme dans le même délai de cinq minutes.',
          'Pour signaler une erreur ou proposer une fiche, écrivez à l’équipe SCD-RDC : la demande est examinée sous 24 heures ouvrées.',
        ],
      },
      {
        title: '5. Limites',
        text: [
          'SCD-RDC DATA est en version pilote : la couverture des provinces et des secteurs s’élargit au fur et à mesure des validations et ne prétend pas, à ce stade, à l’exhaustivité.',
          'Les totaux affichés ne portent que sur les fiches publiées et les montants déclarés publiables.',
        ],
      },
    ],
    back: '← Retour au tableau de bord',
    report: 'Signaler une erreur ou proposer une fiche',
  },
}

export type Dict = typeof fr

const en: Dict = {
  htmlLang: 'en',
  intlLocale: 'en-GB',
  // Nombres : « 415.2M USD » (l'anglais britannique écrirait « 415.2m »)
  numberLocale: 'en-US',
  meta: {
    description:
      'Who funds what, where, and for whom? The portfolio of development cooperation in the DRC, province by province.',
  },
  skip: 'Skip to content',
  banner: {
    lead: 'Illustrative data:',
    before: 'the projects, institutions and amounts shown are',
    strong: 'fictitious',
    after:
      '. They show how the platform works and will be replaced by project sheets validated by the implementing institutions.',
  },
  topbar: { home: 'SCD-RDC DATA, home', back: 'SCD-RDC website', langLabel: 'Language', otherLang: 'Français', otherLangShort: 'FR' },
  footer: {
    about:
      'Development Cooperation Week in the DRC. Project sheets are published once validated by the source institutions.',
    map: 'Base map: geoBoundaries, © OpenStreetMap contributors (ODbL 1.0).',
    methodology: 'Methodology',
    legal: 'Legal notice',
    privacy: 'Privacy',
    accessibility: 'Accessibility',
  },
  intro: {
    eyebrow: 'SCD-RDC DATA · Pilot version',
    titleLight: 'Who funds what, where, ',
    titleBold: 'and for whom?',
    text: 'The portfolio of development cooperation in the DRC, province by province. Only project sheets validated by the source institutions are published.',
  },
  method: {
    title: 'How to read this data',
    items: [
      'A project sheet is published only once the institution that provided it has validated it. It always states its source and the date it was last updated.',
      'Amounts are shown only if the institution has declared them publishable. They stay in their original currency, with no conversion.',
      'The map counts projects by the province they are attached to (26 provinces, 2015 boundaries).',
      'The Sustainable Development Goals (SDGs) of a project are those declared by the implementing institution; a project may contribute to several.',
    ],
    link: 'Read the full methodology',
  },
  collecting: {
    eyebrow: 'Pilot version · data being validated',
    title: 'The first project sheets are on their way',
    none: 'No project sheet has been validated yet. ',
    text: 'Project sheets are published as the implementing institutions validate them; each province will then be shaded on the map.',
    retry: 'If you are looking for a sheet that has already been published, please try again in a few minutes.',
    fieldsTitle: 'What a project sheet contains',
    fields: [
      'Title and public summary',
      'Implementing institution, partners, supervising authority',
      'Sector, province / territory, related SDGs',
      'Objectives, period, target population',
      'Amount and source (if validated and publishable)',
      'Status: announced → closed',
      'Results and indicators',
      'Source, date of last update, validation status',
    ],
    mapLabel: 'Map of the 26 provinces of the Democratic Republic of the Congo',
  },
  dashboard: {
    filters: 'Filters',
    demoNoteLead: 'Illustrative data',
    demoNote:
      ': the figures, map and charts below are calculated from fictitious projects. They do not describe actual cooperation in the DRC.',
    projects: 'Projects',
    allPublished: 'All published sheets',
    allDemo: 'Fictitious illustrative sheets',
    provinces: 'Provinces covered',
    sectors: 'Sectors',
    of: (n: number) => `of ${n}`,
    funding: 'Published funding',
    withAmount: 'with a published amount',
    notConverted: (list: string) => `, plus ${list} not converted`,
    and: ' and ',
    published: 'published',
    byProvince: 'Projects by province',
    bySector: 'Projects by sector',
    byStatus: 'Project status',
    bySdg: 'Projects by Sustainable Development Goal',
    fundingBySector: 'Published funding by sector (USD)',
    listTitle: 'Project sheets',
    pageOf: (page: number, count: number) => `page ${page} of ${count}`,
    newest: 'most recent first',
    empty: 'No project matches these filters.',
    updated: (summary: string) => `Results updated: ${summary}.`,
  },
  filters: {
    sector: 'Sector',
    allSectors: 'All sectors',
    province: 'Province',
    allProvinces: 'All provinces',
    sdg: 'Goal (SDG)',
    allSdgs: 'All SDGs',
    status: 'Status',
    allStatuses: 'All statuses',
    submit: 'Filter',
    reset: 'Reset',
  },
  pagination: { label: 'Result pages', prev: 'Previous', next: 'Next', status: (p: number, c: number) => `Page ${p} of ${c}` },
  sdg: {
    short: 'SDG',
    legend:
      'The figure shows the number of project sheets linked to each goal, as declared by the implementing institution. A project may contribute to several goals. Icons: United Nations.',
    activeFilter: '(active filter, select to remove it)',
    none: 'no projects',
  },
  map: {
    reset: 'Whole DRC',
    legend: 'Number of projects',
    none: 'None',
    creditLead: 'Base map:',
    creditOsm: 'OpenStreetMap contributors',
    help: 'Use the arrow keys to move between provinces, then Enter to show their projects.',
  },
  card: {
    demo: 'Illustrative · fictitious',
    validated: 'Validated sheet',
    updatedOn: (date: string) => `Updated ${date}`,
    noAmount: 'Amount not published',
    sdgs: 'Sustainable Development Goals',
    frenchOnly: 'In French',
  },
  fiche: {
    back: 'All projects',
    demo: 'Illustrative data · fictitious sheet',
    validated: 'Validated sheet',
    frenchOnly:
      'This sheet has not yet been translated by the source institution: its text is shown in French, as validated.',
    summary: 'Summary',
    sdgs: 'Sustainable Development Goals',
    sdgLinkTitle: 'See all project sheets linked to this goal',
    objectives: 'Objectives',
    results: 'Results and indicators',
    indicator: 'Indicator',
    value: 'Value',
    period: 'Period',
    source: 'Source',
    noResults: 'No results published yet.',
    keyInfo: 'Key information',
    status: 'Status',
    location: 'Location',
    population: 'Target population',
    amount: 'Amount',
    notSpecified: 'Not specified',
    notPublished: 'Not published',
    fundingSource: 'Funding source',
    partners: 'Partners',
    supervision: 'Supervising authority',
    locator: (province: string) => `Location map: ${province}`,
    sourceLine: (source: string, status: string) => `Source of this sheet: ${source}. Status: ${status}.`,
    statusDemo: 'illustrative data, fictitious sheet',
    statusOk: 'confirmed',
  },
  notFound: { title: 'Project sheet not found', text: 'This sheet does not exist or is no longer published.', back: 'All projects' },
  loading: 'Loading projects…',
  period: { since: (m: string) => `since ${m}`, until: (m: string) => `until ${m}` },
  count: { project: ['project', 'projects'], sheet: ['sheet', 'sheets'] },
  methodology: {
    metaTitle: 'Methodology',
    metaDescription:
      'How SCD-RDC DATA collects, checks, publishes and updates the project sheets of development cooperation in the DRC.',
    titleLight: 'Methodology: ',
    titleBold: 'collection, verification, updates',
    intro:
      'Who funds what, where, and for whom? To answer without ever inventing data, or presenting unverified data as verified, every project sheet follows the same process.',
    steps: [
      {
        title: '1. Collection',
        text: [
          'Project sheets are provided by the institutions implementing the projects (ministries, agencies, technical and financial partners) or entered by the SCD-RDC team from their official documents.',
          'Each sheet follows the minimum fields set out in the terms of reference: title, summary, institution, sector, province, objectives, period, target population, status, results and related Sustainable Development Goals.',
          'No personal or sensitive data is collected.',
        ],
      },
      {
        title: '2. Verification',
        text: [
          'A sheet remains “pending” until the source institution has validated it. Only a validator account of the team can set it to “Confirmed”.',
          'Every sheet must state its source and the date it was last updated.',
          'The amount and funding source are shown only if the institution has authorised their publication in writing. Amounts stay in their original currency, with no conversion or rounding.',
        ],
      },
      {
        title: '3. Publication',
        text: [
          'Only “Confirmed” sheets are published; the platform checks this a second time when displaying them.',
          'A validated sheet appears on SCD-RDC DATA within five minutes.',
          'The map counts projects by the province they are attached to (26 provinces, 2015 boundaries). The Sustainable Development Goals are those declared by the implementing institution.',
        ],
      },
      {
        title: '4. Updates and corrections',
        text: [
          'Institutions are invited to update their sheets at least at each edition of the SCD-RDC.',
          'A sheet set back to “pending” (error, information to be reviewed) disappears from the platform within the same five minutes.',
          'To report an error or propose a sheet, write to the SCD-RDC team: requests are reviewed within 24 working hours.',
        ],
      },
      {
        title: '5. Limitations',
        text: [
          'SCD-RDC DATA is a pilot version: coverage of provinces and sectors grows as sheets are validated and does not, at this stage, claim to be exhaustive.',
          'The totals shown cover only published sheets and amounts declared publishable.',
        ],
      },
    ],
    back: '← Back to the dashboard',
    report: 'Report an error or propose a sheet',
  },
}

const DICTS: Record<Lang, Dict> = { fr, en }
export const dict = (lang: Lang) => DICTS[lang]
