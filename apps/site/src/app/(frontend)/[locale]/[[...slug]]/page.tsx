import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { dataUrl } from '@/lib/data-url'
import { ROUTES } from '@/maquette/routes'

// Toutes les pages du site : copie exacte de la maquette « Site complet · A ».
// Chaque page contient la version ordinateur et la version mobile de la maquette ;
// la feuille de style n'en montre qu'une selon la largeur de l'écran.
type Params = Promise<{ locale: string; slug?: string[] }>

const routeOf = (slug?: string[]) => ROUTES[(slug ?? []).join('/')]

export function generateStaticParams() {
  return Object.keys(ROUTES).map((r) => ({ locale: 'fr', slug: r ? r.split('/') : [] }))
}
export const dynamicParams = false

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const route = routeOf((await params).slug)
  return route?.title ? { title: route.title } : {}
}

export default async function Page({ params }: { params: Params }) {
  const route = routeOf((await params).slug)
  if (!route) notFound()
  const { desktop, mobile } = await route.load()
  const data = dataUrl('fr')
  return (
    <>
      <div className="maquette maquette--desktop" dangerouslySetInnerHTML={{ __html: desktop.replaceAll('__DATA_URL__', data) }} />
      <div className="maquette maquette--mobile" dangerouslySetInnerHTML={{ __html: mobile.replaceAll('__DATA_URL__', data) }} />
    </>
  )
}
