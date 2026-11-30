import { notFound } from 'next/navigation'

// Toute adresse inconnue affiche la page « introuvable » dans la bonne langue (et avec la mise en page de DATA).
export default function UnknownPage() {
  notFound()
}
