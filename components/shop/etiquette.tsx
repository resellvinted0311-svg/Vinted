import { cn } from '@/lib/utils/cn'
import { PASTILLES, TEINTES, rayonDe } from '@/lib/design/familles'
import { Pictogramme } from './pictogramme'

/**
 * Le visuel d'une pièce qui n'a pas encore de photographie : son ÉTIQUETTE.
 *
 * ---------------------------------------------------------------------------
 * Ce qu'il remplace
 * ---------------------------------------------------------------------------
 * Un lavis bleu-gris, identique sur toutes les vignettes. Avec un inventaire
 * entièrement sans photo, le catalogue devenait une grille de rectangles vides
 * — la première chose qu'on voyait en arrivant, et elle disait « en travaux ».
 *
 * L'étiquette montre ce que la boutique SAIT de la pièce, et seulement cela :
 * son rayon (pictogramme et teinte de la famille), sa marque, sa taille, et la
 * couleur quand elle tombe dans la palette. Aucune de ces informations n'est
 * inventée, et aucune ne se fait passer pour une photo : c'est un dessin au
 * trait, assumé comme tel, et il s'efface de lui-même dès qu'une photographie
 * est posée — le composant qui l'appelle ne le rend qu'en son absence.
 *
 * ---------------------------------------------------------------------------
 * Deux formats
 * ---------------------------------------------------------------------------
 * `carte` : la vignette d'une grille. Le coin haut gauche reste libre — c'est
 * là que la vignette pose « Vendu » ou « En cours d'achat » —, et le coin bas
 * droit aussi, où se tient le bouton favori.
 *
 * `fiche` : le grand cadre de la page d'une pièce, qui porte en plus l'état et
 * la matière, puisqu'il remplace la galerie.
 */
export function Etiquette({
  categorie,
  marque,
  taille,
  couleur,
  libelleCouleur,
  details = [],
  format = 'carte',
  className,
}: {
  /** Identifiant du rayon de la pièce. */
  categorie: string | null | undefined
  marque?: string | null
  taille?: string | null
  /** Code de la palette (`kaki`, `marine`…), quand la pièce en a un. */
  couleur?: string | null
  libelleCouleur?: string | null
  /** Faits supplémentaires du format `fiche` : état, matière. */
  details?: readonly string[]
  format?: 'carte' | 'fiche'
  className?: string
}) {
  const rayon = rayonDe(categorie)
  const teinte = TEINTES[rayon.famille]
  const pastille = couleur ? PASTILLES[couleur] : undefined
  const fiche = format === 'fiche'

  return (
    <div
      aria-hidden
      className={cn(
        'etiquette relative isolate flex h-full w-full flex-col items-center justify-center overflow-hidden',
        className,
      )}
      style={
        {
          '--etiquette-fond': teinte.fond,
          '--etiquette-trait': teinte.trait,
        } as React.CSSProperties
      }
    >
      {/* La couture : un liseré piqué à l'intérieur du bord, comme sur une
          étiquette tissée. C'est elle qui fait lire le cadre comme un objet
          fini, et non comme un emplacement qui attend son contenu. */}
      <span
        className={cn(
          'etiquette__couture pointer-events-none absolute',
          fiche ? 'inset-4 rounded-[14px]' : 'inset-2 rounded-[9px]',
        )}
      />

      {/* L'œillet de l'étiquette volante. */}
      <span
        className={cn(
          'etiquette__oeillet absolute left-1/2 -translate-x-1/2',
          fiche ? 'top-9 h-4 w-4' : 'top-5 h-2.5 w-2.5',
        )}
      />

      <Pictogramme
        nom={rayon.pictogramme}
        trait={fiche ? 2 : 1.5}
        className={cn(
          'etiquette__dessin relative',
          fiche ? 'w-[48%]' : 'w-[54%]',
        )}
      />

      {marque ? (
        <span
          className={cn(
            'etiquette__marque relative max-w-[80%] truncate text-center font-display font-bold uppercase tracking-tight text-ink',
            fiche ? 'mt-6 text-3xl sm:text-4xl' : 'mt-2 text-sm sm:text-base',
          )}
        >
          {marque}
        </span>
      ) : null}

      {fiche && details.length > 0 ? (
        <span className="relative mt-3 flex max-w-[85%] flex-wrap justify-center gap-x-3 gap-y-1 text-center">
          {details.map((detail) => (
            <span key={detail} className="label-reg text-muted">
              {detail}
            </span>
          ))}
        </span>
      ) : null}

      {taille || pastille ? (
        <span
          className={cn(
            'absolute flex items-center gap-1.5',
            fiche
              ? 'bottom-9 left-1/2 -translate-x-1/2'
              : 'bottom-3.5 left-3.5',
          )}
        >
          {taille ? (
            <span
              className={cn(
                'etiquette__taille data inline-flex items-center justify-center rounded-full bg-paper font-semibold text-ink',
                fiche
                  ? 'h-14 min-w-14 px-4 text-xl'
                  : 'h-8 min-w-8 px-2.5 text-xs',
              )}
            >
              {taille}
            </span>
          ) : null}
          {pastille ? (
            <span
              title={libelleCouleur ?? undefined}
              className={cn(
                'etiquette__pastille rounded-full',
                fiche ? 'h-7 w-7' : 'h-4 w-4',
              )}
              style={{ backgroundColor: pastille }}
            />
          ) : null}
        </span>
      ) : null}
    </div>
  )
}
