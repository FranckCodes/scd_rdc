'use client'

import Image from 'next/image'
import { type CSSProperties, useState } from 'react'

import { Arrow } from './Arrow'

export type SectorLink = { key: string; label: string; href: string }

// « Neuf secteurs, dix-sept ODD » (accueil, direction D).
// - Au défilement, les secteurs s'allument un par un et les barres « / » pivotent en apparaissant (CSS, styles.css).
// - La photo glisse doucement dans son cadre (parallaxe, CSS).
// - Au survol ou au clavier : les autres secteurs s'estompent, un trait se dessine sous le secteur visé,
//   et la légende de la photo mène à ses projets sur DATA.
// Sans JavaScript : la liste et la légende (premier secteur) fonctionnent comme de simples liens.
export function SectorsShowcase({
  eyebrow,
  text,
  cta,
  items,
}: {
  eyebrow: string
  text: string
  cta: string
  items: SectorLink[]
}) {
  const [active, setActive] = useState(0)
  const current = items[active]

  return (
    <div className="container sectors-d">
      <div className="stack">
        <h2 className="eyebrow" id="sectors-title">
          {eyebrow}
        </h2>
        <ul className="sectors-d__list">
          {items.map((item, i) => (
            <li key={item.key} style={{ '--i': i, '--n': items.length } as CSSProperties}>
              <a href={item.href} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-muted">{text}</p>
      </div>
      <figure className="sectors-d__photo">
        <Image src="/images/port.jpg" alt="" fill sizes="(max-width: 900px) 100vw, 40vw" />
        {current && (
          <figcaption className="sectors-d__caption">
            <span key={current.key} className="sectors-d__caption-name">
              {current.label}
            </span>
            <a href={current.href} className="sectors-d__caption-link">
              <span className="visually-hidden">{current.label} : </span>
              {cta} <Arrow />
            </a>
          </figcaption>
        )}
      </figure>
    </div>
  )
}
