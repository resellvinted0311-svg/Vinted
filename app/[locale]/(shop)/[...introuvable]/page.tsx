import { notFound } from 'next/navigation'

/**
 * Toute adresse de la boutique qui ne correspond à aucune page.
 *
 * Sans elle, une adresse inconnue sous `/fr/…` ne passait par aucune page de
 * la boutique : le framework servait sa page d'erreur brute, en anglais, hors
 * de la mise en page. Les routes précises l'emportent toujours sur ce
 * fourre-tout — il ne reçoit que ce que personne d'autre ne sert.
 */
export default function AdresseInconnue(): never {
  notFound()
}
