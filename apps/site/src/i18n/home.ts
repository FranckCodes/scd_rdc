import type { Locale } from './config'

// Textes propres à l'accueil « D — Immersif » (adoptée le 30 novembre 2026).
// ⚠ EN, ZH, RU et AR : traductions PROVISOIRES, relecture humaine requise avant mise en ligne (TDR §12).

export type HomeDictionary = {
  heroAlt: string
  photoCredit: string
  /** Phrase de mission, révélée mot à mot au défilement. */
  mission: string
  missionClosing: string
  componentsIntro: string
  more: string
  sectorsEyebrow: string
  sectorsText: string
  /** Légende de la photo des secteurs : lien vers les projets du secteur visé */
  sectorsCta: string
  figures: { provinces: string; sdgs: string; sample: string; sheet: string; sheetText: string }
  footerCta: string
  /** Section ODD en arche : pastille, trois étapes (fonctionnement de DATA) et lien affiché au survol d'une tuile */
  sdgArch: { eyebrow: string; steps: { title: string; text: string }[]; tileCta: string }
}

const fr: HomeDictionary = {
  heroAlt: 'Maisons de pêcheurs sur pilotis au bord du fleuve, village de Yaligimba, Mongala',
  photoCredit: 'Yaligimba, Mongala · Toza Productions / Unsplash',
  mission:
    'Nous réunissons celles et ceux qui financent, celles et ceux qui réalisent et celles et ceux qui en bénéficient, pour que la coopération se voie sur le terrain.',
  missionClosing: 'C’est ainsi que la coopération rend des comptes.',
  componentsIntro:
    'Chaque composante répond à une question : qui décide, qui montre, qui témoigne, qui innove, qui obtient des résultats.',
  more: 'En savoir plus',
  sectorsEyebrow: 'Neuf secteurs, dix-sept ODD',
  sectorsText: 'Choisissez un secteur pour voir ses projets sur SCD-RDC DATA.',
  sectorsCta: 'Voir ses projets sur DATA',
  figures: {
    provinces: 'provinces sur la carte',
    sdgs: 'objectifs de développement durable',
    sample: 'projets phares visés pour la version pilote',
    sheet: 'Source, date, statut',
    sheetText: 'indiqués sur chaque fiche',
  },
  footerCta: 'Dites-nous comment vous souhaitez contribuer.',
  sdgArch: {
    eyebrow: '17 objectifs · un cadre commun',
    steps: [
      { title: 'Les institutions déclarent', text: 'Chaque projet présenté sur SCD-RDC DATA indique les objectifs auxquels il contribue, selon la déclaration de l’institution qui le porte.' },
      { title: 'Vous choisissez un objectif', text: 'Touchez une tuile ci-dessus : vous arrivez directement sur les projets liés à cet objectif.' },
      { title: 'Vous consultez les fiches', text: 'Chaque fiche sur DATA précise sa source, sa date et son statut de validation.' },
    ],
    tileCta: 'Voir ses projets sur DATA',
  },
}

const en: HomeDictionary = {
  heroAlt: 'Fishermen’s stilt houses on the river bank, Yaligimba village, Mongala',
  photoCredit: 'Yaligimba, Mongala · Toza Productions / Unsplash',
  mission:
    'We bring together those who fund, those who deliver and those who benefit, so that cooperation can be seen on the ground.',
  missionClosing: 'This is how cooperation is held to account.',
  componentsIntro:
    'Each component answers one question: who decides, who shows, who testifies, who innovates, who delivers results.',
  more: 'Learn more',
  sectorsEyebrow: 'Nine sectors, seventeen SDGs',
  sectorsText: 'Choose a sector to see its projects on SCD-RDC DATA.',
  sectorsCta: 'See its projects on DATA',
  figures: {
    provinces: 'provinces on the map',
    sdgs: 'Sustainable Development Goals',
    sample: 'flagship projects targeted for the pilot version',
    sheet: 'Source, date, status',
    sheetText: 'shown on every project sheet',
  },
  footerCta: 'Tell us how you would like to contribute.',
  sdgArch: {
    eyebrow: '17 goals · one shared framework',
    steps: [
      { title: 'Institutions declare', text: 'Each project on SCD-RDC DATA shows the goals it contributes to, as declared by the institution that leads it.' },
      { title: 'You choose a goal', text: 'Select a tile above to go straight to the projects linked to that goal.' },
      { title: 'You read the project sheets', text: 'Each sheet on DATA states its source, its date and its validation status.' },
    ],
    tileCta: 'See its projects on DATA',
  },
}

const zh: HomeDictionary = {
  heroAlt: '蒙加拉省亚利金巴村河边的高脚渔屋',
  photoCredit: 'Yaligimba, Mongala · Toza Productions / Unsplash',
  mission: '我们汇聚出资方、实施方和受益方，让合作成果在当地看得见。',
  missionClosing: '这就是合作的问责之道。',
  componentsIntro: '每个板块回答一个问题：谁决策，谁展示，谁见证，谁创新，谁取得成果。',
  more: '了解更多',
  sectorsEyebrow: '九大领域，十七项可持续发展目标',
  sectorsText: '选择一个领域，在 SCD-RDC DATA 上查看相关项目。',
  sectorsCta: '在 DATA 上查看相关项目',
  figures: {
    provinces: '个省份上图',
    sdgs: '项可持续发展目标',
    sample: '个旗舰项目（试点版目标）',
    sheet: '来源、日期、状态',
    sheetText: '每份项目卡片均有注明',
  },
  footerCta: '告诉我们您希望如何参与。',
  sdgArch: {
    eyebrow: '17 个目标 · 一个共同框架',
    steps: [
      { title: '机构自行申报', text: '在 SCD-RDC DATA 上展示的每个项目都注明其所贡献的目标，依据牵头机构的申报。' },
      { title: '选择一个目标', text: '点击上方的方块，即可直达与该目标相关的项目。' },
      { title: '查阅项目档案', text: 'DATA 上的每份档案都注明来源、日期和核实状态。' },
    ],
    tileCta: '在 DATA 上查看相关项目',
  },
}

const ru: HomeDictionary = {
  heroAlt: 'Рыбацкие дома на сваях на берегу реки, деревня Ялигимба, Монгала',
  photoCredit: 'Yaligimba, Mongala · Toza Productions / Unsplash',
  mission:
    'Мы объединяем тех, кто финансирует, тех, кто реализует, и тех, кто получает пользу, чтобы результаты сотрудничества были видны на местах.',
  missionClosing: 'Так сотрудничество становится подотчётным.',
  componentsIntro:
    'Каждый компонент отвечает на вопрос: кто решает, кто показывает, кто свидетельствует, кто внедряет новое, кто добивается результатов.',
  more: 'Подробнее',
  sectorsEyebrow: 'Девять секторов, семнадцать ЦУР',
  sectorsText: 'Выберите сектор, чтобы увидеть его проекты на SCD-RDC DATA.',
  sectorsCta: 'Проекты сектора на DATA',
  figures: {
    provinces: 'провинций на карте',
    sdgs: 'целей устойчивого развития',
    sample: 'флагманских проектов в пилотной версии',
    sheet: 'Источник, дата, статус',
    sheetText: 'указаны в каждой карточке',
  },
  footerCta: 'Расскажите, как вы хотите принять участие.',
  sdgArch: {
    eyebrow: '17 целей · общая основа',
    steps: [
      { title: 'Организации заявляют', text: 'Каждый проект на SCD-RDC DATA указывает цели, которым он способствует, по заявлению ведущей его организации.' },
      { title: 'Вы выбираете цель', text: 'Нажмите на плитку выше, чтобы перейти к проектам, связанным с этой целью.' },
      { title: 'Вы изучаете карточки', text: 'В каждой карточке на DATA указаны источник, дата и статус проверки.' },
    ],
    tileCta: 'Проекты по этой цели на DATA',
  },
}

const ar: HomeDictionary = {
  heroAlt: 'بيوت صيادين على ركائز عند ضفة النهر، قرية ياليغيمبا، مونغالا',
  photoCredit: 'Yaligimba, Mongala · Toza Productions / Unsplash',
  mission: 'نجمع من يموّلون ومن ينفّذون ومن يستفيدون، كي يظهر أثر التعاون على أرض الواقع.',
  missionClosing: 'هكذا يخضع التعاون للمساءلة.',
  componentsIntro: 'يجيب كل مكوّن عن سؤال: من يقرّر، ومن يعرض، ومن يشهد، ومن يبتكر، ومن يحقّق النتائج.',
  more: 'اعرف المزيد',
  sectorsEyebrow: 'تسعة قطاعات، سبعة عشر هدفًا للتنمية المستدامة',
  sectorsText: 'اختر قطاعًا لعرض مشاريعه على منصة SCD-RDC DATA.',
  sectorsCta: 'عرض مشاريعه على منصة DATA',
  figures: {
    provinces: 'مقاطعة على الخريطة',
    sdgs: 'هدفًا للتنمية المستدامة',
    sample: 'مشروعًا رائدًا مستهدفًا للنسخة التجريبية',
    sheet: 'المصدر والتاريخ والحالة',
    sheetText: 'مذكورة في كل بطاقة مشروع',
  },
  footerCta: 'أخبرونا كيف ترغبون في المساهمة.',
  sdgArch: {
    eyebrow: '17 هدفًا · إطار مشترك',
    steps: [
      { title: 'المؤسسات تُصرّح', text: 'يُبيّن كل مشروع معروض على منصة SCD-RDC DATA الأهداف التي يسهم فيها، وفق تصريح المؤسسة التي تقوده.' },
      { title: 'تختارون هدفًا', text: 'انقروا على أحد المربعات أعلاه للانتقال مباشرة إلى المشاريع المرتبطة بهذا الهدف.' },
      { title: 'تطّلعون على البطاقات', text: 'تذكر كل بطاقة على DATA مصدرها وتاريخها وحالة التحقق منها.' },
    ],
    tileCta: 'عرض مشاريعه على منصة DATA',
  },
}

const dictionaries: Record<Locale, HomeDictionary> = { fr, en, zh, ru, ar }
export const getHomeDictionary = (locale: Locale) => dictionaries[locale]
