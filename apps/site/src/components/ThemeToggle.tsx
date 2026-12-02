'use client'

import { useLayoutEffect, useSyncExternalStore } from 'react'

const KEY = 'scd-theme'
const QUERY = '(prefers-color-scheme: dark)'

type Theme = 'dark' | 'light'

// Choix enregistré sur l'appareil ; sinon, réglage clair/sombre du système.
function preferred(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Stockage bloqué : on suit le système
  }
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

function apply(theme: Theme) {
  if (document.documentElement.dataset.theme !== theme) document.documentElement.dataset.theme = theme
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  // Le système ou un autre onglet change : on suit (un choix enregistré garde la priorité)
  const sync = () => apply(preferred())
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', sync)
  window.addEventListener('storage', sync)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', sync)
    window.removeEventListener('storage', sync)
  }
}

// Bouton clair / sombre (en-tête, toujours visible).
// L'icône affichée est choisie en CSS : elle est juste dès le premier affichage.
export function ThemeToggle({ label }: { label: string }) {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'dark',
    () => false,
  )

  // Au changement de langue, React peut recréer <html> et effacer l'attribut : on le repose avant l'affichage
  useLayoutEffect(() => apply(preferred()), [])

  const toggle = () => {
    const next: Theme = dark ? 'light' : 'dark'
    apply(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Stockage bloqué : le choix vaut pour cette page seulement
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={dark}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <svg className="theme-toggle__moon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <svg className="theme-toggle__sun" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" />
      </svg>
    </button>
  )
}
