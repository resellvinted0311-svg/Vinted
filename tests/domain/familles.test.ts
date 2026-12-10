import { describe, it, expect } from 'vitest'
import { CATEGORIES } from '../../prisma/seed-data/catalogue'
import { TEINTES, rayonDe } from '@/lib/design/familles'

/**
 * Les teintes et les pictogrammes des pièces sans photographie.
 *
 * Deux promesses de `lib/design/familles.ts`, et chacune casserait sans bruit :
 *
 *  - le texte posé sur une étiquette — marque, taille, titre d'une carte de
 *    rayon — reste lisible quelle que soit la famille. Une teinte ajoutée un
 *    cran trop soutenue ferait tomber le contraste sans que rien ne le dise ;
 *  - chaque rayon de la boutique a SON dessin. Un rayon oublié tomberait sur
 *    le cintre générique : rien de cassé, mais une grille où les jupes et les
 *    sacs se ressemblent.
 */

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  ) as [number, number]
  return (clair + 0.05) / (sombre + 0.05)
}

/** `--ink` de la charte claire (app/globals.css). */
const ENCRE = '#10233a'

describe('les teintes des familles', () => {
  it('gardent l’encre du texte au-dessus de 12:1 sur chaque fond', () => {
    for (const [famille, teinte] of Object.entries(TEINTES)) {
      expect(contraste(ENCRE, teinte.fond), famille).toBeGreaterThan(12)
    }
  })

  it('laissent le trait du pictogramme se détacher du fond (3:1, élément graphique)', () => {
    for (const [famille, teinte] of Object.entries(TEINTES)) {
      expect(contraste(teinte.trait, teinte.fond), famille).toBeGreaterThan(3)
    }
  })
})

describe('les pictogrammes des rayons', () => {
  it('existent pour chaque rayon de la boutique', () => {
    const sansDessin = CATEGORIES.map((categorie) => categorie.slug).filter(
      (slug) => rayonDe(slug).pictogramme === 'cintre',
    )
    expect(sansDessin).toEqual([])
  })

  it('tombent sur le cintre pour un rayon inconnu, sans lever', () => {
    expect(rayonDe('rayon-ajoute-depuis-la-regie')).toEqual({
      famille: 'autre',
      pictogramme: 'cintre',
    })
    expect(rayonDe(null).pictogramme).toBe('cintre')
  })
})
