import Link from 'next/link'

import { SDGS, sdgIcon } from '@scd/ui/reference'

import { formatAmountShort, formatDate, provinceLabel, sdgLabel, sectorLabel, statusLabel } from '../lib/format'
import { dict, localPath, type Lang } from '../lib/i18n'
import type { Project } from '../lib/projects'

// Carte d'une fiche projet dans la liste. Toute la carte est cliquable (lien étiré sur le titre).
// Sur la version anglaise, une fiche pas encore traduite garde ses textes en français (lang="fr").
export function ProjectCard({ project, demo, lang }: { project: Project; demo: boolean; lang: Lang }) {
  const t = dict(lang).card
  const textLang = project.textLang !== lang ? project.textLang : undefined
  return (
    <article className="card">
      <p className="card__meta">
        {sectorLabel(project.sector, lang)} · {provinceLabel(project.province, lang)}
      </p>
      <h3 className="card__title" lang={textLang}>
        <Link href={localPath(lang, `/projets/${project.slug}`)} className="card__link">
          {project.title}
        </Link>
      </h3>
      <p className="card__institution">{project.institution}</p>
      {project.sdgs.length > 0 && (
        <ul className="card__sdgs" aria-label={t.sdgs}>
          {SDGS.filter((s) => project.sdgs.includes(s.id)).map((s) => (
            <li key={s.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sdgIcon(s.id, lang)}
                alt={sdgLabel(s.id, lang)}
                title={sdgLabel(s.id, lang)}
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
              />
            </li>
          ))}
        </ul>
      )}
      <div className="card__facts">
        <span className="chip" data-status={project.status}>
          {statusLabel(project.status, lang)}
        </span>
        {project.funding ? (
          <span className="card__amount">{formatAmountShort(project.funding.amount, project.funding.currency, lang)}</span>
        ) : (
          <span className="card__amount card__amount--none">{t.noAmount}</span>
        )}
      </div>
      <p className="card__source">
        {demo ? <span className="tag tag--demo">{t.demo}</span> : <span className="tag tag--ok">{t.validated}</span>}
        {textLang && <span className="tag tag--lang">{t.frenchOnly}</span>}
        <span>{t.updatedOn(formatDate(project.updatedOn, lang))}</span>
      </p>
    </article>
  )
}
