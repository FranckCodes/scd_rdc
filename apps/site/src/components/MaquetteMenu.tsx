'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

const OPEN_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"></path></svg>'
const CLOSE_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"></path></svg>'

// Menu mobile de la maquette (A-Menu-mobile) : le bouton bleu de l'en-tête ouvre le panneau bleu
// sous l'en-tête. Se ferme avec le même bouton, avec Échap ou en changeant de page.
export function MaquetteMenu({ panel }: { panel: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const menu = ref.current
    if (!menu) return
    const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('[data-menu-toggle]')]
    const setOpen = (open: boolean) => {
      menu.hidden = !open
      for (const b of buttons()) {
        b.setAttribute('aria-expanded', String(open))
        b.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu')
        b.innerHTML = open ? CLOSE_ICON : OPEN_ICON
      }
      if (open) {
        const header = buttons().find((b) => b.offsetParent)?.closest('header')
        menu.style.top = `${header ? header.getBoundingClientRect().bottom : 0}px`
      }
    }
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('[data-menu-toggle]')) setOpen(menu.hidden)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false)
        buttons().find((b) => b.offsetParent)?.focus()
      }
    }
    setOpen(false)
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [pathname])

  return <div id="menu-mobile" className="maquette-menu" ref={ref} hidden dangerouslySetInnerHTML={{ __html: panel }} />
}
