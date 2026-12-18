import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import React from 'react'

import { MaquetteMenu } from '@/components/MaquetteMenu'
import { MaquetteReveal } from '@/components/MaquetteReveal'
import { dataUrl } from '@/lib/data-url'
import { menuPanel } from '@/maquette/menu'

import '../styles.css'

// Nouveau site : copie exacte de la maquette « Site complet · A », en français seulement.
export const revalidate = 60

export function generateStaticParams() {
  return [{ locale: 'fr' }]
}
export const dynamicParams = false

const BASE = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
// Polices de la maquette
const FONTS =
  'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;500;600;700;800&family=Raleway:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap'

// Facteur de réduction de la version ordinateur (voir styles.css), recalculé quand la fenêtre change de taille
const zoomScript = `(function(){var d=document.documentElement;function f(){var w=d.clientWidth;d.style.setProperty('--maquette-zoom',String(w>=900&&w<1440?w/1440:1))}f();addEventListener('resize',f);addEventListener('DOMContentLoaded',f);try{new ResizeObserver(f).observe(d)}catch(e){}})()`

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: { default: 'SCD-RDC · Semaine de la Coopération au Développement', template: '%s · SCD-RDC' },
  description:
    'Rendez-vous national de la coopération au développement en République démocratique du Congo. Coopérer pour développer, rendre compte pour transformer.',
  openGraph: {
    type: 'website',
    siteName: 'SCD-RDC',
    locale: 'fr',
    images: [{ url: '/images/og-scd-rdc.png', width: 1200, height: 630, alt: 'SCD-RDC' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og-scd-rdc.png'] },
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (locale !== 'fr') notFound()

  return (
    // suppressHydrationWarning : le script de réduction pose --maquette-zoom sur <html> avant React
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>
        <Script id="maquette-zoom" strategy="beforeInteractive">
          {zoomScript}
        </Script>
        <a className="skip-link skip-link--desktop" href="#contenu">
          Aller au contenu
        </a>
        <a className="skip-link skip-link--mobile" href="#contenu-m">
          Aller au contenu
        </a>
        <main>{children}</main>
        <MaquetteReveal />
        <MaquetteMenu panel={menuPanel.replaceAll('__DATA_URL__', dataUrl('fr'))} />
        {process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === '1' && <Analytics />}
      </body>
    </html>
  )
}
