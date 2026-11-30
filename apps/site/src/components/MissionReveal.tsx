import React from 'react'

import type { Locale } from '@/i18n/config'
import { segmentWords as words } from '@/lib/words'

// Phrase de mission révélée mot à mot pendant le défilement (accueil, direction D).
// CSS pur (animation-timeline) : chaque mot passe de pâle à blanc à son tour, au rythme du défilement.
// - Sans prise en charge ou avec « Réduire les animations » : le texte est simplement affiché en entier.
// - Les lecteurs d'écran lisent la phrase d'un seul tenant (les mots découpés leur sont masqués).

export function MissionReveal({ locale, text, closing }: { locale: Locale; text: string; closing: string }) {
  const parts = [...words(text, locale), '\n', ...words(closing, locale)]
  const total = parts.filter((p) => p.trim() && p !== '\n').length
  let index = 0
  return (
    <section className="mission">
      <div className="container mission__inner">
        <p className="mission__text" aria-hidden="true">
          {parts.map((part, i) => {
            if (part === '\n') return <span key={i} className="mission__break" />
            if (!part.trim()) return part
            const n = index++
            return (
              <span key={i} className="mission__word" style={{ '--w': n / total } as React.CSSProperties}>
                {part}
              </span>
            )
          })}
        </p>
        <p className="visually-hidden">
          {text} {closing}
        </p>
      </div>
    </section>
  )
}
