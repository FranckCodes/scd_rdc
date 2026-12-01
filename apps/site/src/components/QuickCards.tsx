'use client'

import Link from 'next/link'
import { type CSSProperties, useEffect, useRef } from 'react'

export type QuickCard = { label: string; text: string; href: string }

const DESKTOP = '(min-width: 1000px)'
const STEP = 76 // décalage vertical entre deux cartes empilées (px) : le titre de chaque carte reste visible

// « Comment vous associer » : quatre cartes, titre seul.
// Grand écran : la section reste fixe pendant qu'on la traverse ; la 1re carte est posée,
// puis chaque suivante arrive de la droite et se pose sur la précédente, un peu plus bas.
// À la fin, les quatre sont empilées en éventail et toutes cliquables.
// Petit écran : les cartes l'une sous l'autre, chacune glisse de la droite quand on l'atteint (CSS).
// Sans JavaScript ou avec « Réduire les animations » : les quatre cartes sont simplement posées.
export function QuickCards({ title, items }: { title: string; items: QuickCard[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const desktop = window.matchMedia(DESKTOP)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let shown = -1 // avancement affiché, qui rattrape en douceur l'avancement réel (inertie)
    let last = 0
    // Courbe sinusoïdale : départ et arrivée en douceur, sans pic de vitesse au milieu
    const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

    const target = () => {
      const rect = track.getBoundingClientRect()
      const run = rect.height - window.innerHeight
      return run > 0 ? Math.min(1, Math.max(0, -rect.top / run)) : 1
    }

    const paint = (progress: number) => {
      const cards = cardsRef.current
      const moving = cards.length - 1 // la 1re carte est déjà posée
      const dir = document.documentElement.dir === 'rtl' ? -1 : 1 // en arabe, les cartes arrivent par la gauche
      const slice = 0.85 / moving
      cards.forEach((card, i) => {
        if (!card || i === 0) return
        // Tranches qui se chevauchent un peu : la carte suivante démarre avant que la précédente soit posée,
        // le mouvement ne s'arrête jamais net entre deux cartes. Les 15 % finaux montrent le paquet complet.
        const start = (i - 1) * slice - slice * 0.15
        const local = ease(Math.min(1, Math.max(0, (progress - start) / (slice * 1.3))))
        const rest = 1 - local
        card.style.transform = `translate3d(${(dir * rest * 70).toFixed(2)}%, ${i * STEP}px, 0) rotate(${(dir * rest * 2.5).toFixed(2)}deg)`
        card.style.opacity = String(Math.min(1, local * 2.2))
      })
    }

    const tick = (now: number) => {
      frame = 0
      const active = desktop.matches && !reduce.matches
      track.toggleAttribute('data-pinned', active)
      if (!active) {
        cardsRef.current.forEach((c) => c && ((c.style.transform = ''), (c.style.opacity = '')))
        shown = -1
        return
      }
      const goal = target()
      if (shown < 0) shown = goal // première image : pas de rattrapage
      // Rattrapage exponentiel indépendant de la cadence d'affichage (≈ 90 % du chemin en 300 ms)
      const dt = last ? Math.min(64, now - last) : 16
      last = now
      shown += (goal - shown) * (1 - Math.exp(-dt / 130))
      if (Math.abs(goal - shown) < 0.0004) shown = goal
      paint(shown)
      if (shown !== goal) frame = requestAnimationFrame(tick)
      else last = 0
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const update = () => schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    desktop.addEventListener('change', schedule)
    reduce.addEventListener('change', schedule)
    update()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      desktop.removeEventListener('change', schedule)
      reduce.removeEventListener('change', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="quickstack-section" aria-labelledby="quick-title">
      <div className="quickstack-track" ref={trackRef}>
        <div className="container quickstack">
          <h2 className="h2 h2--d quickstack__title" id="quick-title">
            {title}
          </h2>
          <ol className="quickstack__cards">
            {items.map((item, i) => (
              <li
                key={item.label}
                ref={(el) => {
                  cardsRef.current[i] = el
                }}
                className="quickstack__card"
                style={{ zIndex: i + 1, '--y': `${i * STEP}px` } as CSSProperties}
              >
                <Link href={item.href} className="quickstack__link">
                  <span className="quickstack__num" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span className="quickstack__label">
                    {item.label}
                    <span className="visually-hidden"> : {item.text}</span>
                  </span>
                  <span className="quickstack__arrow" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M3 11 11 3M5 3h6v6" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
