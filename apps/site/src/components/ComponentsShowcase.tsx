'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'

import { Arrow } from './Arrow'

export type ShowcaseItem = { title: string; text: string; href: string; image: string; color: string }

const DESKTOP = '(min-width: 1000px)'

// Les cinq composantes (accueil, direction D).
// Grand écran : la liste et le panneau photo restent fixes pendant qu'on fait défiler la section ;
// la composante active avance toute seule au rythme du défilement (comme une page qui se tourne).
// Un clic sur un titre fait défiler jusqu'à sa position, pour que défilement et choix restent d'accord.
// Petit écran : un accordéon, la photo s'ouvre sous le titre.
// Sans JavaScript : la première composante est ouverte et chaque titre reste un lien vers sa page.
export function ComponentsShowcase({ items, more }: { items: ShowcaseItem[]; more: string }) {
  const [active, setActive] = useState(0)
  const baseId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const shown = active < 0 ? 0 : active

  // Défilement → composante active (grand écran seulement)
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const media = window.matchMedia(DESKTOP)
    let frame = 0
    const update = () => {
      frame = 0
      if (!media.matches) return
      const rect = track.getBoundingClientRect()
      const run = rect.height - window.innerHeight
      if (run <= 0) return
      const progress = Math.min(0.999, Math.max(0, -rect.top / run))
      setActive(Math.floor(progress * items.length))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items.length])

  const choose = (i: number, open: boolean) => {
    const track = trackRef.current
    if (track && window.matchMedia(DESKTOP).matches) {
      // Grand écran : on va à la position de défilement de cette composante
      const run = track.offsetHeight - window.innerHeight
      const top = track.getBoundingClientRect().top + window.scrollY
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: top + run * ((i + 0.5) / items.length), behavior: reduce ? 'auto' : 'smooth' })
      setActive(i)
      return
    }
    setActive(open ? -1 : i)
  }

  return (
    <div className="showcase-track" ref={trackRef} style={{ '--count': items.length } as CSSProperties}>
      <div className="showcase">
        <ol className="showcase__list">
          {items.map((item, i) => {
            const open = i === active
            const panelId = `${baseId}-${i}`
            return (
              <li key={item.title} className="showcase__item" data-open={open || undefined}>
                <button
                  type="button"
                  className="showcase__toggle"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => choose(i, open)}
                >
                  <span className="showcase__num">0{i + 1}</span>
                  <span className="showcase__title">{item.title}</span>
                  <span className="showcase__sign" aria-hidden="true" />
                </button>
                {/* Toujours présent pour pouvoir s'ouvrir et se fermer en douceur (hauteur animée en CSS) ;
                    fermé, il est inerte : ni lu, ni atteignable au clavier */}
                <div id={panelId} className="showcase__detail" inert={!open}>
                  <div className="showcase__detail-inner">
                    <Image className="showcase__detail-img" src={item.image} alt="" width={800} height={533} sizes="100vw" />
                    <p>{item.text}</p>
                    <Link className="link-arrow" href={item.href}>
                      {more} <Arrow />
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        {/* Panneau du grand écran : purement visuel, le texte est déjà dans la liste */}
        <div className="showcase__panel" aria-hidden="true">
          <div className="showcase__stage">
            {items.map((item, i) => (
              <Image
                key={item.image + i}
                className="showcase__photo"
                data-visible={i === shown || undefined}
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 1000px) 0px, 50vw"
              />
            ))}
            {/* Une seule carte blanche, toujours là ; seuls ses textes changent :
                l'ancien s'efface, puis le nouveau monte (jamais deux textes l'un sur l'autre) */}
            <div className="showcase__card" style={{ borderTopColor: items[shown]?.color }}>
              {items.map((item, i) => (
                <div key={item.title} className="showcase__card-body" data-visible={i === shown || undefined}>
                  <span className="showcase__card-num">0{i + 1}</span>
                  <span className="showcase__card-title">{item.title}</span>
                  <span className="showcase__card-text">{item.text}</span>
                </div>
              ))}
            </div>
            {/* Avancement : une graduation par composante */}
            <div className="showcase__progress">
              {items.map((item, i) => (
                <span key={item.title} data-done={i <= shown || undefined} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
