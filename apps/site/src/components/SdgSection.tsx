import React from 'react'

import { SDGS, sdgIcon, type SdgLocale } from '@scd/ui/reference'

import { dataUrl } from '@/lib/data-url'

import { Arrow } from './Arrow'

// « La coopération au service des ODD » (accueil) : les 17 icônes officielles de l'ONU en arche,
// chacune menant aux fiches de SCD-RDC DATA liées à cet objectif. Aucun chiffre ici :
// les comptes vivent sur DATA, à partir des seules fiches confirmées.
// - Icônes officielles non modifiées : chaque tuile prolonge seulement la couleur de son objectif autour de l'icône.
// - Grand écran : 9 colonnes, le titre se loge dans le creux de l'arche. Mobile : 5 colonnes, titre en dessous.
// - Au défilement, les tuiles montent en vague depuis le centre ; rien avec « Réduire les animations » (styles.css).
// - Symbole SCD-RDC en filigrane, fixe (jamais animé). ⚠ Opacité réduite à la demande du webmaster :
//   la charte interdit en principe de changer l'opacité du logo, à faire valider avant mise en ligne.

type Column = { top: number; hs: number[] }

// Grand écran : tuiles de 116 px, espacées de 18 px, dans un cadre de 1188 × 500 (proportions conservées).
const DESKTOP = {
  tile: 116,
  gap: 18,
  height: 500,
  cols: [
    { top: 150, hs: [158, 150] },
    { top: 108, hs: [116, 130, 116] },
    { top: 96, hs: [116, 128] },
    { top: 78, hs: [236] },
    { top: 52, hs: [250] },
    { top: 78, hs: [236] },
    { top: 96, hs: [128, 116] },
    { top: 108, hs: [116, 130, 116] },
    { top: 150, hs: [150, 158] },
  ] as Column[],
}

// Mobile : tuiles de 62 px, espacées de 10 px, dans un cadre de 350 × 330.
const MOBILE = {
  tile: 62,
  gap: 10,
  height: 330,
  cols: [
    { top: 62, hs: [70, 62, 70] },
    { top: 30, hs: [62, 70, 62, 70] },
    { top: 8, hs: [80, 92, 80] },
    { top: 30, hs: [70, 62, 70, 62] },
    { top: 62, hs: [70, 62, 70] },
  ] as Column[],
}

type Box = { x: number; y: number; w: number; h: number; d: number; edge?: 'start' | 'end' }

// Position de chaque tuile en pourcentage du cadre, plus sa distance à la colonne centrale (pour la vague).
function layout({ tile, gap, height, cols }: typeof DESKTOP): Box[] {
  const width = cols.length * tile + (cols.length - 1) * gap
  const middle = (cols.length - 1) / 2
  return cols.flatMap((col, ci) => {
    let y = col.top
    return col.hs.map((h) => {
      const box = {
        x: ((ci * (tile + gap)) / width) * 100,
        y: (y / height) * 100,
        w: (tile / width) * 100,
        h: (h / height) * 100,
        d: Math.abs(ci - middle),
        edge: ci === 0 ? ('start' as const) : ci === cols.length - 1 ? ('end' as const) : undefined,
      }
      y += h + gap
      return box
    })
  })
}

const desktopBoxes = layout(DESKTOP)
const mobileBoxes = layout(MOBILE)

const pct = (n: number) => `${n.toFixed(3)}%`

export function SdgSection({
  locale,
  labels,
  arch,
}: {
  locale: SdgLocale
  labels: { titleLight: string; titleBold: string; text: string; link: string }
  arch: { eyebrow: string; steps: { title: string; text: string }[]; tileCta: string }
}) {
  const prefix = locale === 'zh' ? '可持续发展目标' : locale === 'ar' ? 'الهدف' : locale === 'ru' ? 'ЦУР' : locale === 'en' ? 'SDG' : 'ODD'

  return (
    <section className="section sdg-arch" aria-labelledby="odd-title">
      <div className="container">
        <div className="sdg-arch__stage">
          {/* Symbole SCD-RDC, décoratif, en filigrane fixe */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sdg-arch__mark" src="/brand/symbole-bleu.png" alt="" width={512} height={504} loading="lazy" decoding="async" />
          <ul className="sdg-arch__tiles">
            {SDGS.map((sdg, i) => {
              const dk = desktopBoxes[i]
              const mb = mobileBoxes[i]
              const style = {
                '--x': pct(dk.x), '--y': pct(dk.y), '--w': pct(dk.w), '--h': pct(dk.h), '--d': dk.d,
                '--mx': pct(mb.x), '--my': pct(mb.y), '--mw': pct(mb.w), '--mh': pct(mb.h), '--md': mb.d,
                '--tile': sdg.color,
              } as React.CSSProperties
              return (
                <li key={sdg.id} style={style} data-edge={dk.edge}>
                  <a href={dataUrl(locale, `/?odd=${sdg.id}#odd-titre`)}>
                    {/* Icône officielle (ONU), non modifiée */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/images${sdgIcon(sdg.id, locale)}`}
                      alt={`${prefix} ${sdg.id} — ${sdg[locale]}`}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="sdg-arch__tip">
                      {arch.tileCta} <Arrow />
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="sdg-arch__head">
          <span className="sdg-arch__pill">{arch.eyebrow}</span>
          <h2 className="sdg-arch__title" id="odd-title">
            {labels.titleLight}
            <span>{labels.titleBold}</span>
          </h2>
        </div>

        <ol className="sdg-arch__steps">
          {arch.steps.map((step, i) => (
            <li key={i}>
              <span className="sdg-arch__dots" aria-hidden="true">
                {SDGS.slice(i * 6, i * 6 + 5).map((sdg) => (
                  <span key={sdg.id} style={{ background: sdg.color }} />
                ))}
              </span>
              <p>{step.text}</p>
              <span className="sdg-arch__step">
                <span className="sdg-arch__num" aria-hidden="true">
                  0{i + 1}
                </span>
                <strong>{step.title}</strong>
              </span>
            </li>
          ))}
        </ol>

        <div className="sdg-arch__cta">
          <a className="btn-pill" href={dataUrl(locale, '/#odd-titre')}>
            {labels.link}
            <span className="btn-pill__icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 11 11 3M5 3h6v6" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
