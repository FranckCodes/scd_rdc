import Link from 'next/link'

import { dashboardHref, type Filters } from '../lib/filters'
import { dict, type Lang } from '../lib/i18n'

// Pages de résultats : liens ordinaires (partageables), qui ramènent en haut de la liste.
export function Pagination({
  lang,
  filters,
  page,
  pageCount,
}: {
  lang: Lang
  filters: Filters
  page: number
  pageCount: number
}) {
  if (pageCount <= 1) return null
  const t = dict(lang).pagination
  return (
    <nav className="pagination" aria-label={t.label}>
      {page > 1 ? (
        <Link className="pagination__link" href={dashboardHref(lang, { ...filters, page: page - 1 }, 'projets')} rel="prev">
          <span aria-hidden="true">←</span> {t.prev}
        </Link>
      ) : (
        <span />
      )}
      <span className="pagination__status">{t.status(page, pageCount)}</span>
      {page < pageCount ? (
        <Link className="pagination__link" href={dashboardHref(lang, { ...filters, page: page + 1 }, 'projets')} rel="next">
          {t.next} <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
