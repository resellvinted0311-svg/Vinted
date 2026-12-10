import { cn } from '@/lib/utils/cn'
import type { Pictogramme as NomPictogramme } from '@/lib/design/familles'

/**
 * Les pictogrammes des rayons, au trait.
 *
 * ---------------------------------------------------------------------------
 * Pourquoi dessinés ici, et pas une bibliothèque d'icônes
 * ---------------------------------------------------------------------------
 * Les jeux d'icônes courants ont un t-shirt et parfois un sac — rarement une
 * jupe plissée, jamais une combinaison ni un maillot une pièce. Mélanger deux
 * jeux donnerait deux épaisseurs de trait et deux façons d'arrondir les
 * angles, et c'est précisément ce qui se voit quand dix-huit rayons s'alignent
 * sur une même page.
 *
 * Chaque dessin tient dans un carré de 48, avec un CONTOUR — la silhouette
 * fermée, à peine teintée — et des DÉTAILS au trait : couture, poche, ceinture.
 * Le trait ne grossit pas avec le dessin (`non-scaling-stroke`) : un
 * pictogramme de deux cents pixels garde la finesse d'un croquis au lieu de
 * prendre l'épaisseur d'un panneau routier.
 */

interface Dessin {
  contour: string
  details: readonly string[]
  /** Petits ronds : boutons, œillets. Centre x, centre y, rayon. */
  points?: readonly (readonly [number, number, number])[]
}

const DESSINS: Readonly<Record<NomPictogramme, Dessin>> = {
  't-shirt': {
    contour:
      'M17 8 L8 12.5 L4.5 20.5 L10.5 23 L13.5 18.5 L13.5 41 L34.5 41 L34.5 18.5 L37.5 23 L43.5 20.5 L40 12.5 L31 8 C29.8 11 27.3 12.8 24 12.8 C20.7 12.8 18.2 11 17 8 Z',
    details: ['M18.6 9.2 C20 11.2 21.8 12.1 24 12.1'],
  },
  chemise: {
    contour:
      'M17.5 7 L9.5 10.5 L5.5 33 L10.5 34 L13.5 19.5 L13.5 42 L34.5 42 L34.5 19.5 L37.5 34 L42.5 33 L38.5 10.5 L30.5 7 L28.5 4.5 L24 6.5 L19.5 4.5 Z',
    details: [
      'M17.5 7 L24 13.5 L30.5 7',
      'M24 13.5 L24 42',
      'M27.5 17 L31 17 L31 21 L27.5 21 Z',
    ],
    points: [
      [24, 19, 0.8],
      [24, 25, 0.8],
      [24, 31, 0.8],
      [24, 37, 0.8],
    ],
  },
  pull: {
    contour:
      'M17 8 C18.7 10.8 21.1 12 24 12 C26.9 12 29.3 10.8 31 8 L38.5 10.5 L43 34.5 L37.8 35.8 L34.5 21 L34.5 41 L13.5 41 L13.5 21 L10.2 35.8 L5 34.5 L9.5 10.5 Z',
    details: [
      'M13.5 37.5 L34.5 37.5',
      'M5.6 31.4 L10.8 30.2',
      'M42.4 31.4 L37.2 30.2',
    ],
  },
  pantalon: {
    contour: 'M14 6 L34 6 L36.5 42 L27.5 42 L24 17 L20.5 42 L11.5 42 Z',
    details: [
      'M14.2 10 L33.8 10',
      'M24 10 L24 17',
      'M14.6 14 C17.2 13.6 18.6 12.2 19 10',
      'M33.4 14 C30.8 13.6 29.4 12.2 29 10',
    ],
  },
  jupe: {
    contour: 'M16.5 8 L31.5 8 L31.5 12 L38.5 40 L9.5 40 L16.5 12 Z',
    details: [
      'M16.5 12 L31.5 12',
      'M20.5 12 L18 40',
      'M24 12 L24 40',
      'M27.5 12 L30 40',
    ],
  },
  short: {
    contour: 'M13.5 12 L34.5 12 L36.5 34 L27 34 L24 22 L21 34 L11.5 34 Z',
    details: ['M13.7 16 L34.3 16', 'M24 16 L24 22'],
  },
  robe: {
    contour:
      'M19.5 12 C21.5 14.5 26.5 14.5 28.5 12 L30 21 L38 42 L10 42 L18 21 Z',
    details: [
      'M19 5 L19.5 12',
      'M29 5 L28.5 12',
      'M18 21 C21.5 22.3 26.5 22.3 30 21',
      'M21.5 25 L18.5 42',
      'M26.5 25 L29.5 42',
    ],
  },
  combinaison: {
    contour:
      'M19.5 13 C21.5 15 26.5 15 28.5 13 L30.5 23 L34 42 L26 42 L24 29 L22 42 L14 42 L17.5 23 Z',
    details: [
      'M19 5 L19.5 13',
      'M29 5 L28.5 13',
      'M17.5 23 L30.5 23',
      'M21.5 16.5 L26.5 16.5 L26.5 20 L21.5 20 Z',
    ],
  },
  veste: {
    contour:
      'M17 7 L9 10.5 L5.5 34 L10.5 35 L13 20 L13 42 L22.5 42 L22.5 20.5 L17 7 M31 7 L39 10.5 L42.5 34 L37.5 35 L35 20 L35 42 L25.5 42 L25.5 20.5 L31 7',
    details: ['M17 7 L24 9.5 L31 7', 'M15 31 L20 31', 'M28 31 L33 31'],
  },
  manteau: {
    contour:
      'M17 6 L9 9.5 L6 36 L11 37 L13 19 L13 44 L22.5 44 L22.5 19 L17 6 M31 6 L39 9.5 L42 36 L37 37 L35 19 L35 44 L25.5 44 L25.5 19 L31 6',
    details: [
      'M17 6 L24 8.5 L31 6',
      'M13 27 L35 27',
      'M21.5 25.5 L26.5 25.5 L26.5 28.5 L21.5 28.5 Z',
    ],
  },
  chaussure: {
    contour:
      'M5 31 C5 27 6.5 24 8.5 22.5 L13 19.5 C15 18.5 16.5 19 17.5 20.5 C20 24.5 24.5 26.5 30 27.5 L38.5 29 C41.5 29.6 43.5 31.5 43.5 34 L43.5 36 L5 36 Z',
    details: [
      'M5 33 L43.5 33',
      'M14 21.5 L16.5 24.5',
      'M17.5 23.5 L20 26.5',
      'M21 25.5 L23 28',
      'M8.5 22.5 L8.5 27',
    ],
  },
  sac: {
    contour: 'M8.5 18 L39.5 18 L36.5 42 L11.5 42 Z',
    details: [
      'M17 18 L17 14 C17 9.5 20 7 24 7 C28 7 31 9.5 31 14 L31 18',
      'M9.1 23 L38.9 23',
      'M22 21.5 L26 21.5 L26 24.5 L22 24.5 Z',
    ],
  },
  lunettes: {
    contour:
      'M7 21 L21 21 L20.2 28 C19.8 31 17.5 33 14.5 33 C11.4 33 8.6 31 8 28 Z M27 21 L41 21 L40 28 C39.4 31 36.6 33 33.5 33 C30.5 33 28.2 31 27.8 28 Z',
    details: [
      'M5 21 L43 21',
      'M21 22.5 C22.5 21 25.5 21 27 22.5',
      'M5 21 L3.5 24',
      'M43 21 L44.5 24',
    ],
  },
  maillot: {
    contour:
      'M17.5 6 L18 13 C18 18.5 15.5 22 16.5 28 L18.5 34 C21 31 27 31 29.5 34 L31.5 28 C32.5 22 30 18.5 30 13 L30.5 6',
    details: ['M18 13 C20.5 16.5 27.5 16.5 30 13'],
  },
  lingerie: {
    contour:
      'M7 30 C7 22 11.5 17 17 17 C20 17 22 19 22 21 L22 30 Z M41 30 C41 22 36.5 17 31 17 C28 17 26 19 26 21 L26 30 Z',
    details: [
      'M6 30 L42 30',
      'M22 24 L26 24',
      'M11 21 L13.5 8',
      'M37 21 L34.5 8',
    ],
  },
  cintre: {
    contour: 'M24 15 L6 30 C5 31 5.5 33 7 33 L41 33 C42.5 33 43 31 42 30 Z',
    details: ['M24 15 L24 12.5 C24 10.5 25.5 9 27.5 9 C29.5 9 31 10.5 31 12.5'],
  },
}

export function Pictogramme({
  nom,
  trait = 1.5,
  className,
}: {
  nom: NomPictogramme
  /** Épaisseur du trait, en pixels d'écran — elle ne suit pas la taille. */
  trait?: number
  className?: string
}) {
  const dessin = DESSINS[nom]

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={trait}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={cn('overflow-visible', className)}
    >
      {/* La silhouette, teintée du même ton que son trait : elle donne un
          corps au dessin sans le transformer en aplat. */}
      <path
        d={dessin.contour}
        fill="currentColor"
        fillOpacity={0.1}
        vectorEffect="non-scaling-stroke"
      />
      {dessin.details.map((d) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" />
      ))}
      {dessin.points?.map(([cx, cy, r]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill="currentColor"
          stroke="none"
        />
      ))}
    </svg>
  )
}
