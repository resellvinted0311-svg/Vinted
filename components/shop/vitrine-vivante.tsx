import { Link } from '@/lib/i18n/navigation'
import { formatPrice } from '@/lib/utils/format'
import type { PublicArticleCard } from '@/lib/db/selectors'
import {
  TEINTES,
  rayonDe,
  type Pictogramme as NomPictogramme,
} from '@/lib/design/familles'
import { pickTranslation } from './article-card'
import { ArticleImage } from './article-image'
import { Etiquette } from './etiquette'
import { Pictogramme } from './pictogramme'

/**
 * La vitrine d'accueil, tant qu'aucune photographie n'est posée.
 *
 * ---------------------------------------------------------------------------
 * Ce qu'elle remplace
 * ---------------------------------------------------------------------------
 * Un grand cadre au lavis uni, qui occupait les trois quarts de la première
 * vue et ne montrait rien : la première impression de la boutique était celle
 * d'un emplacement qui attend son image.
 *
 * Deux choses le remplissent maintenant, et aucune n'est un décor inventé :
 *
 *  - un fond aux teintes des familles de vêtements, qui dérive lentement —
 *    le seul mouvement permanent du site, et il s'arrête pour qui a demandé
 *    moins d'animations ;
 *  - les DERNIÈRES PIÈCES ENTRÉES, en étiquettes volantes, chacune un lien
 *    vers sa fiche. C'est le stock réel, au prix réel : la vitrine montre ce
 *    qu'il y a à acheter au lieu d'une ambiance.
 *
 * Le jour où un visuel est réglé dans la régie, `HeroBanner` l'affiche à la
 * place, et ce composant n'est plus rendu.
 */

export function FondVivant() {
  return (
    <div aria-hidden className="vitrine-fond absolute inset-0 -z-10">
      <span className="vitrine-fond__tache vitrine-fond__tache--1" />
      <span className="vitrine-fond__tache vitrine-fond__tache--2" />
      <span className="vitrine-fond__tache vitrine-fond__tache--3" />
      <span className="vitrine-fond__tache vitrine-fond__tache--4" />
    </div>
  )
}

/**
 * Trois positions écrites à la main, et non calculées : une composition qui
 * se répartit toute seule finit en grille, et une grille de trois cartes dans
 * un bandeau se lit comme un carrousel en panne. L'inclinaison alterne, la
 * hauteur aussi, et aucune carte ne couvre plus d'un quart d'une autre.
 */
const POSITIONS = [
  { haut: '8%', droite: '41%', inclinaison: '-7deg', delai: '0ms' },
  { haut: '19%', droite: '2%', inclinaison: '5deg', delai: '140ms' },
  { haut: '53%', droite: '23%', inclinaison: '-2.5deg', delai: '280ms' },
] as const

export function EtiquettesVolantes({
  pieces,
  locale,
  libelleTaille,
}: {
  pieces: readonly PublicArticleCard[]
  locale: string
  /** « Taille », pour le nom accessible de chaque lien. */
  libelleTaille: string
}) {
  const choisies = pieces.slice(0, POSITIONS.length)
  if (choisies.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] max-w-[44rem] lg:block">
      {choisies.map((piece, index) => {
        const position = POSITIONS[index]!
        const titre =
          pickTranslation(piece.translations, locale)?.title ?? piece.sku
        const prix = formatPrice(piece.priceCents, locale)
        const image = piece.images[0]

        return (
          <div
            key={piece.id}
            className="etiquette-volante absolute"
            style={
              {
                top: position.haut,
                right: position.droite,
                '--inclinaison': position.inclinaison,
                '--delai': position.delai,
                '--decalage': `${index * -2.3}s`,
              } as React.CSSProperties
            }
          >
            <Link
              href={`/a/${piece.slug}`}
              aria-label={`${titre}, ${libelleTaille} ${piece.sizeLabel}, ${prix}`}
              className="etiquette-volante__carte group pointer-events-auto block w-[13.5rem] rounded-[18px] bg-paper p-2.5 xl:w-[15rem]"
            >
              <span className="block aspect-[4/3] overflow-hidden rounded-[12px]">
                {image ? (
                  <ArticleImage image={image} sizes="240px" />
                ) : (
                  <Etiquette
                    categorie={piece.category?.slug}
                    taille={piece.sizeLabel}
                    couleur={piece.color}
                  />
                )}
              </span>
              <span className="flex items-end justify-between gap-3 px-1.5 pb-1 pt-3">
                <span className="min-w-0">
                  <span className="block truncate font-display text-sm font-bold uppercase leading-tight tracking-tight text-ink">
                    {piece.brand?.name ?? titre}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {titre}
                  </span>
                </span>
                <span className="data shrink-0 text-sm font-semibold text-ink">
                  {prix}
                </span>
              </span>
            </Link>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Sur téléphone, les étiquettes n'ont pas la place : le titre occupe déjà le
 * bas du cadre, et trois cartes l'auraient recouvert. Le haut du cadre reçoit
 * à la place trois pictogrammes en rang, dans les teintes de leur famille —
 * une composition, pas une information, d'où `aria-hidden`. Ils restent
 * entiers et sous la barre : coupés par elle, ils se lisaient comme un
 * défaut d'affichage.
 */
const COLLAGE: readonly {
  nom: NomPictogramme
  rayon: string
  classe: string
}[] = [
  {
    nom: 'veste',
    rayon: 'vestes-legeres',
    classe: 'right-[62%] top-[7%] w-[23%] -rotate-[8deg]',
  },
  {
    nom: 'robe',
    rayon: 'robes',
    classe: 'right-[34%] top-[3%] w-[25%] rotate-[5deg]',
  },
  {
    nom: 't-shirt',
    rayon: 't-shirts',
    classe: 'right-[6%] top-[9%] w-[23%] -rotate-[4deg]',
  },
]

export function CollageMobile() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden lg:hidden"
    >
      {COLLAGE.map((element) => (
        <span
          key={element.nom}
          className={`vitrine-collage absolute ${element.classe}`}
          style={{ color: TEINTES[rayonDe(element.rayon).famille].trait }}
        >
          <Pictogramme nom={element.nom} trait={1.5} className="w-full" />
        </span>
      ))}
    </div>
  )
}
