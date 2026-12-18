'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

// Animations — phase 1 : apparitions au défilement.
// Les titres de section, les cartes (en cascade), les photos et les logos des partenaires apparaissent
// en fondu quand ils arrivent à l'écran. L'en-tête, le bandeau de titre (héros) et le pied de page ne
// bougent pas. Ce qui est déjà visible au chargement n'est pas masqué (pas de clignotement).
// L'empreinte du logo (data-reveal="zoom", posée par le convertisseur) apparaît sans que son dessin change.
// Sans JavaScript, ou si la personne a demandé moins de mouvements, tout est simplement affiché.

const CARD_PARENTS = 'grid, flex'
const MAX_STAGGER = 5

function isLayout(el: Element, kinds: string) {
  const d = getComputedStyle(el).display
  return kinds.split(', ').some((k) => d === k || d === `inline-${k}`)
}

function markTargets(root: HTMLElement) {
  const marked: HTMLElement[] = []
  const mark = (el: HTMLElement, i = 0) => {
    if (el.closest('[data-reveal]') && !el.hasAttribute('data-reveal')) return // déjà dans un bloc animé
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '')
    el.style.setProperty('--reveal-i', String(Math.min(i, MAX_STAGGER)))
    marked.push(el)
  }
  const sections = [...root.querySelectorAll<HTMLElement>(':scope > div > section')]
  // La première section est le bandeau de titre (héros) : on n'y touche pas
  for (const section of sections.slice(1)) {
    // Titres de section (avec leur surtitre s'il est juste avant)
    for (const h2 of section.querySelectorAll<HTMLElement>('h2')) {
      const head = h2.parentElement && h2.parentElement !== section && h2.parentElement.children.length <= 3 ? h2.parentElement : h2
      mark(head)
    }
    // Rangées de cartes : enfants d'une grille ou d'une rangée flexible qui se ressemblent
    for (const box of section.querySelectorAll<HTMLElement>('div, ul, nav')) {
      const kids = [...box.children] as HTMLElement[]
      if (kids.length < 2 || kids.length > 12 || !isLayout(box, CARD_PARENTS)) continue
      // Rangée qui défile horizontalement (carrousel, filtres) : les éléments hors écran n'« arriveraient » jamais
      if (['auto', 'scroll'].includes(getComputedStyle(box).overflowX) || box.scrollWidth > box.clientWidth + 2) continue
      const tags = new Set(kids.map((k) => k.tagName))
      const cardLike = tags.size === 1 && kids.every((k) => k.tagName !== 'SPAN' && k.tagName !== 'H2' && k.textContent!.trim().length + k.querySelectorAll('img, svg').length > 0)
      if (!cardLike || getComputedStyle(box).flexDirection === 'column') continue
      if (kids.some((k) => k.querySelector('h2'))) continue
      kids.forEach((k, i) => mark(k, i))
    }
    // Photos, carte et citation isolées
    for (const el of section.querySelectorAll<HTMLElement>('img, figure, blockquote')) {
      if (!el.parentElement?.closest('[data-reveal]') && !el.closest('[data-revealed]')) mark(el.tagName === 'IMG' && el.parentElement?.children.length === 1 ? el.parentElement : el)
    }
  }
  // Tout ce qui est marqué dans la page (y compris lors d'un second passage, et l'empreinte data-reveal="zoom")
  return [...new Set([...marked, ...root.querySelectorAll<HTMLElement>('[data-reveal]')])]
}

// Animations, phase 4 : une image qui a une version animée (data-anime, la carte de la RDC) la charge
// au moment où elle apparaît, pour que l'animation se joue sous les yeux de la personne.
function reveal(el: Element) {
  el.setAttribute('data-revealed', '')
  const imgs = el.matches('img[data-anime]') ? [el] : [...el.querySelectorAll('img[data-anime]')]
  for (const img of imgs as HTMLImageElement[]) {
    if (img.dataset.anime) img.src = img.dataset.anime
    delete img.dataset.anime
  }
}

export function MaquetteReveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return
    // Seule la version affichée (ordinateur ou mobile) est préparée
    const root = [...document.querySelectorAll<HTMLElement>('.maquette')].find((m) => m.offsetParent !== null || getComputedStyle(m).display !== 'none')
    if (!root) return
    const targets = markTargets(root)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            reveal(e.target)
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )
    const vh = window.innerHeight
    for (const el of targets) {
      // Déjà à l'écran au chargement : on le laisse affiché
      if (el.getBoundingClientRect().top < vh * 0.9) reveal(el)
      else io.observe(el)
    }
    document.documentElement.classList.add('reveal-ready')
    return () => io.disconnect()
  }, [pathname])

  return null
}
