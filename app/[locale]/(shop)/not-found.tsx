import { getTranslations } from 'next-intl/server'
import { Link } from '@/lib/i18n/navigation'
import { Pictogramme } from '@/components/shop/pictogramme'

/**
 * La page introuvable, dans la boutique.
 *
 * ---------------------------------------------------------------------------
 * Ce qu'elle remplace
 * ---------------------------------------------------------------------------
 * La page par défaut du framework : « 404 | This page could not be found. »,
 * en anglais, sur fond blanc, sans barre ni pied de page. Quelqu'un qui
 * arrivait par un vieux lien — une pièce partagée il y a un mois, une
 * catégorie renommée — sortait de la boutique sans aucun chemin pour y
 * revenir, et dans une langue qui n'était peut-être pas la sienne.
 *
 * Celle-ci garde la barre et le pied de page, parle la langue de l'adresse,
 * et propose les deux seules suites utiles : le catalogue, ou l'accueil.
 * Le cintre vide n'est pas un clin d'œil gratuit : c'est le cas le plus
 * fréquent ici — une pièce unique vendue, dont le lien circule encore.
 */
export default async function Introuvable() {
  const t = await getTranslations('notFound')

  return (
    <section className="relative mx-auto flex max-w-[var(--colonne)] flex-col items-start gap-6 overflow-hidden px-4 pb-28 pt-16 sm:px-6 sm:pt-24 lg:flex-row lg:items-center lg:gap-16">
      <div
        aria-hidden
        className="etiquette relative flex aspect-square w-48 shrink-0 items-center justify-center rounded-[28px] sm:w-64"
        style={
          {
            '--etiquette-fond': '#edf1f6',
            '--etiquette-trait': '#5f7390',
          } as React.CSSProperties
        }
      >
        <span className="etiquette__couture pointer-events-none absolute inset-3 rounded-[20px]" />
        <Pictogramme nom="cintre" trait={2} className="w-[62%]" />
      </div>

      <div className="flex max-w-xl flex-col gap-4">
        <p className="label-reg text-muted">{t('code')}</p>
        <h1 className="type-section font-display font-bold uppercase text-ink">
          {t('title')}
        </h1>
        <p className="text-lg text-muted">{t('body')}</p>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Link
            href="/catalogue"
            className="lift gradient-accent inline-flex min-h-[52px] items-center rounded-input border-[1.5px] border-stamp px-7 font-display font-bold uppercase tracking-tight text-ink-inverse"
          >
            {t('catalogue')}
          </Link>
          <Link
            href="/"
            className="text-base text-ink underline underline-offset-4 hover:text-stamp"
          >
            {t('home')}
          </Link>
        </div>
      </div>
    </section>
  )
}
