/**
 * Les familles de vêtements, et la teinte qui les signale tant qu'aucune
 * photographie n'est posée.
 *
 * ---------------------------------------------------------------------------
 * Pourquoi ce fichier existe
 * ---------------------------------------------------------------------------
 * L'inventaire est arrivé de l'application de gestion sans une seule photo.
 * Chaque emplacement d'image du site tombait alors sur le même lavis bleu-gris
 * — la vitrine, les vignettes, les cartes de rayon, la fiche — et une page
 * entière de rectangles identiques se lit comme un site en travaux, pas comme
 * une boutique en attente de ses photos.
 *
 * Ce qui remplace le lavis n'invente rien : la famille et la catégorie sont
 * celles de la pièce, la marque et la taille aussi. Seules la teinte et le
 * pictogramme sont un choix de mise en page — un code visuel qui aide à
 * parcourir une grille, comme les intercalaires d'un classeur.
 *
 * Fichier PUR : ni base, ni réseau. Il est lu par les composants serveur comme
 * par les composants client.
 */

/** Les familles, telles que l'arbre des catégories les range. */
export type Famille =
  | 'hauts'
  | 'bas'
  | 'robes'
  | 'vestes'
  | 'chaussures'
  | 'sacs'
  | 'accessoires'
  | 'bain'
  | 'autre'

/**
 * Le pictogramme de chaque rayon, par son identifiant de catégorie.
 *
 * Un rayon parent prend le pictogramme de son enfant le plus courant : « Hauts »
 * se reconnaît à un t-shirt, « Bas » à un pantalon. Un rayon inconnu — ajouté
 * depuis la régie après l'écriture de ce fichier — tombe sur le cintre, qui
 * dit « vêtement » sans rien affirmer d'autre.
 */
export type Pictogramme =
  | 't-shirt'
  | 'chemise'
  | 'pull'
  | 'pantalon'
  | 'jupe'
  | 'short'
  | 'robe'
  | 'combinaison'
  | 'veste'
  | 'manteau'
  | 'chaussure'
  | 'sac'
  | 'lunettes'
  | 'maillot'
  | 'lingerie'
  | 'cintre'

interface Rayon {
  famille: Famille
  pictogramme: Pictogramme
}

const RAYONS: Readonly<Record<string, Rayon>> = {
  hauts: { famille: 'hauts', pictogramme: 't-shirt' },
  't-shirts': { famille: 'hauts', pictogramme: 't-shirt' },
  chemises: { famille: 'hauts', pictogramme: 'chemise' },
  'pulls-sweats': { famille: 'hauts', pictogramme: 'pull' },
  bas: { famille: 'bas', pictogramme: 'pantalon' },
  'jeans-pantalons': { famille: 'bas', pictogramme: 'pantalon' },
  jupes: { famille: 'bas', pictogramme: 'jupe' },
  shorts: { famille: 'bas', pictogramme: 'short' },
  robes: { famille: 'robes', pictogramme: 'robe' },
  combinaisons: { famille: 'robes', pictogramme: 'combinaison' },
  'vestes-manteaux': { famille: 'vestes', pictogramme: 'veste' },
  'vestes-legeres': { famille: 'vestes', pictogramme: 'veste' },
  manteaux: { famille: 'vestes', pictogramme: 'manteau' },
  chaussures: { famille: 'chaussures', pictogramme: 'chaussure' },
  sacs: { famille: 'sacs', pictogramme: 'sac' },
  accessoires: { famille: 'accessoires', pictogramme: 'lunettes' },
  'maillots-de-bain': { famille: 'bain', pictogramme: 'maillot' },
  'lingerie-nuit': { famille: 'bain', pictogramme: 'lingerie' },
}

const INCONNU: Rayon = { famille: 'autre', pictogramme: 'cintre' }

export function rayonDe(slug: string | null | undefined): Rayon {
  return (slug ? RAYONS[slug] : undefined) ?? INCONNU
}

/**
 * La teinte de chaque famille : un fond très pâle et une encre plus soutenue
 * de la même couleur, pour le pictogramme.
 *
 * Toutes restent dans la lumière du papier — aucune n'est plus foncée que le
 * lavis qu'elles remplacent — pour que les pièces sans photo ne crient pas
 * plus fort que celles qui en auront une. L'encre du texte posé dessus reste
 * `--ink` : sur ces fonds, le contraste dépasse 12:1 partout (vérifié par
 * `tests/domain/familles.test.ts`).
 */
export const TEINTES: Readonly<
  Record<Famille, { fond: string; trait: string; nom: string }>
> = {
  hauts: { fond: '#e7eff9', trait: '#5d7fae', nom: 'ciel' },
  bas: { fond: '#ebe7f5', trait: '#7a6aa8', nom: 'lilas' },
  robes: { fond: '#f6e8e6', trait: '#b0706a', nom: 'poudre' },
  vestes: { fond: '#e5eee7', trait: '#5f8a6d', nom: 'sauge' },
  chaussures: { fond: '#f3ede2', trait: '#9a7f55', nom: 'sable' },
  sacs: { fond: '#f7eadf', trait: '#b07a4f', nom: 'abricot' },
  accessoires: { fond: '#e2f0ef', trait: '#4f8984', nom: 'menthe' },
  bain: { fond: '#f7e6ee', trait: '#ad6a8a', nom: 'pétale' },
  autre: { fond: '#edf1f6', trait: '#5f7390', nom: 'brume' },
}

/**
 * Les couleurs de la palette de la boutique, en pastille.
 *
 * Elles ne servent qu'à une pastille à côté du nom de la couleur, jamais à
 * teinter le visuel entier : une pièce « kaki » dessinée en kaki laisserait
 * croire qu'on montre le vêtement, alors qu'on montre son étiquette.
 */
export const PASTILLES: Readonly<Record<string, string>> = {
  ecru: '#efe8d8',
  marine: '#1f2f4d',
  kaki: '#7b7a4a',
  noir: '#141414',
  bordeaux: '#6e1f2c',
  gris: '#9aa0a8',
  camel: '#b8874f',
}
