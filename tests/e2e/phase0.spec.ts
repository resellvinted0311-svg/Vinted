import { test, expect } from '@playwright/test'

/**
 * Mot de passe des comptes de démonstration, lu dans l'environnement.
 *
 * Il n'est plus écrit dans le dépôt : celui qui y figurait a été inséré tel
 * quel dans la base de production par le script de build.
 */
const SEED_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? ''

/**
 * Livrable de Phase 0 : voir l'accueil stylé et se connecter.
 *
 * Ces tests passent par l'interface réelle — formulaire, Server Action,
 * cookie de session — et non par des appels d'API : c'est la seule façon de
 * vérifier que la connexion fonctionne vraiment de bout en bout.
 */

test.describe('Accueil', () => {
  test('affiche la signature et la baseline', async ({ page }) => {
    await page.goto('/fr')

    await expect(page.getByText('Nina & Diego').first()).toBeVisible()
    await expect(
      page.getByText('La seconde main à portée de main').first(),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Comment ça marche' }),
    ).toBeVisible()
  })

  test('la racine redirige vers une langue', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/(fr|en|es|it|nl|de|pt|pl)$/)
  })

  test('bascule de langue et la conserve', async ({ page }) => {
    await page.goto('/fr')

    await page.getByLabel('Langue').click()
    await page.getByRole('option', { name: 'Nederlands' }).click()

    await expect(page).toHaveURL(/\/nl/)
    await expect(
      page.getByText('Tweedehands binnen handbereik').first(),
    ).toBeVisible()
  })

  test('applique les jetons de couleur du thème', async ({ page }) => {
    await page.goto('/fr')

    /**
     * Valeur épinglée volontairement : c'est le garde-fou qui signale qu'une
     * refonte a touché la palette.
     *
     * Il a fait son travail deux fois. Au passage à « Rose & Cuivre » d'abord :
     * le crème écru (#f3f0e7) a laissé la place à un crème rosé (#fbf3f0). Puis
     * au passage au DENIM, où la toile cesse d'être un crème pour devenir de
     * l'indigo — l'inversion la plus profonde qu'ait connue cette palette,
     * puisque le fond et l'encre échangent leurs rôles.
     *
     * Il a fait son travail une troisième fois au passage AU BLANC : la toile
     * de denim disparaît, le fond redevient du papier et l'encre repasse au
     * sombre. C'est la même inversion qu'au passage au denim, en sens inverse.
     *
     * La valeur n'est plus la moyenne d'une toile tissée — il n'y a plus de
     * toile. C'est un blanc franc, et le lavis de page qui passe par-dessus
     * ne le teinte plus que d'un souffle.
     *
     * La valeur est mise à jour ici EN MÊME TEMPS que la feuille de style,
     * jamais après coup — un garde-fou qu'on desserre pour faire passer un test
     * ne garde plus rien.
     *
     * Les rapports de contraste de la nouvelle palette, eux, sont vérifiés par
     * `tests/domain/palette.test.ts`, qui les recalcule depuis `globals.css`.
     */
    const paper = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--paper')
        .trim(),
    )
    /*
      Le navigateur RÉÉCRIT la valeur : `#ffffff` déclaré dans la feuille est
      relu `#fff`. On compare donc sur une forme normalisée plutôt que sur la
      chaîne, sinon le test échoue sur une abréviation et non sur une couleur.
    */
    const enSixChiffres = (v: string) =>
      /^#[0-9a-f]{3}$/.test(v)
        ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`
        : v
    expect(enSixChiffres(paper.toLowerCase())).toBe('#ffffff')

    // Le jeton doit aussi être réellement peint : déclaré sans être appliqué,
    // il passerait le contrôle ci-dessus tout en laissant la page blanche.
    const background = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    )
    expect(background).toBe('rgb(255, 255, 255)')
  })
})

/**
 * Luminance relative et rapport de contraste, tels que les définissent les WCAG.
 *
 * Recopiés ici plutôt qu'importés de `tests/domain/palette.test.ts` : ce
 * fichier-là calcule à partir des JETONS déclarés, celui-ci à partir des
 * couleurs RÉELLEMENT PEINTES. Les deux doivent pouvoir diverger — c'est
 * justement l'écart entre les deux qu'on cherche.
 */
function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((octet) => {
    const canal = octet / 255
    return canal <= 0.03928
      ? canal / 12.92
      : Math.pow((canal + 0.055) / 1.055, 2.4)
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a: number[], b: number[]): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  ) as [number, number]
  return (clair + 0.05) / (sombre + 0.05)
}

test.describe('Le fond de page reste lisible', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`les mentions secondaires tiennent le seuil AA en thème ${theme}`, async ({
      page,
    }) => {
      /**
       * Ce que ce test empêche, et il l'a déjà empêché une fois.
       *
       * Le fond du site est passé d'un crème uni à un dégradé teinté. Le
       * premier essai reprenait tel quel le lavis des cadres de fiche : mesure
       * faite, `--muted` y tombait à 4,30:1, sous le seuil AA de 4,5 imposé par
       * le cahier des charges. Rien ne l'aurait signalé — la page reste jolie,
       * le texte reste visible pour qui a une bonne vue, et le défaut ne se
       * découvre qu'à l'audit d'accessibilité.
       *
       * Le calcul par jetons ne pouvait pas l'attraper : le fond n'est pas une
       * couleur déclarée mais un `color-mix` résolu par le navigateur. On
       * mesure donc la couleur PEINTE, aux deux extrémités du dégradé.
       *
       * Depuis le passage au denim, ce fond est une IMAGE tissée surmontée d'un
       * lavis translucide. On compose donc le lavis sur `--paper`, qui porte la
       * couleur MOYENNE de la toile. C'est une approximation, et il faut le
       * dire : les fils les plus clairs du tissage remontent localement
       * au-dessus de cette moyenne. Elle reste la bonne mesure de référence —
       * mais elle explique pourquoi on garde de la marge au lieu de se poser
       * sur le seuil.
       */
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('/fr')

      const mesures = await page.evaluate(() => {
        // Le canvas sert de convertisseur : `getComputedStyle` rend un
        // `oklab(...)` que rien ne sait lire en octets, alors qu'un pixel
        // peint est toujours en sRGB.
        const toile = document.createElement('canvas')
        toile.width = 1
        toile.height = 1
        const pinceau = toile.getContext('2d')
        if (!pinceau) throw new Error('canvas 2d indisponible')

        const sonde = document.createElement('div')
        document.body.appendChild(sonde)

        const peindre = (valeur: string): number[] => {
          sonde.style.backgroundColor = valeur
          pinceau.clearRect(0, 0, 1, 1)
          pinceau.fillStyle = getComputedStyle(sonde).backgroundColor
          pinceau.fillRect(0, 0, 1, 1)
          const octets = pinceau.getImageData(0, 0, 1, 1).data
          return [octets[0] ?? 0, octets[1] ?? 0, octets[2] ?? 0]
        }

        const resultat = {
          // Les deux extrémités de `--gradient-page`, telles qu'elles sont
          // déclarées dans globals.css.
          // Le lavis est désormais TRANSLUCIDE et posé sur la toile tissée :
          // on le compose donc sur `--paper`, qui porte la couleur moyenne de
          // cette toile. Les pourcentages doivent suivre `--gradient-page` —
          // une sonde qui mesure une formule que la page n'utilise plus est
          // pire qu'aucune sonde.
          depart: peindre('color-mix(in oklab, var(--stamp) 7%, var(--paper))'),
          arrivee: peindre('color-mix(in oklab, var(--mark) 5%, var(--paper))'),
          muted: peindre('var(--muted)'),
          ink: peindre('var(--ink)'),
        }

        sonde.remove()
        return resultat
      })

      const AA = 4.5
      const paires: [string, number[], number[]][] = [
        [
          'les mentions secondaires au départ du fond',
          mesures.muted,
          mesures.depart,
        ],
        [
          'les mentions secondaires à son arrivée',
          mesures.muted,
          mesures.arrivee,
        ],
        ['le texte courant au départ du fond', mesures.ink, mesures.depart],
        ['le texte courant à son arrivée', mesures.ink, mesures.arrivee],
      ]

      for (const [role, devant, derriere] of paires) {
        const rapport = contraste(devant, derriere)
        expect(
          rapport,
          `${role} : ${rapport.toFixed(2)}:1, il en faut ${AA}`,
        ).toBeGreaterThanOrEqual(AA)
      }
    })
  }
})

test.describe('Barre de navigation', () => {
  test('flotte : elle reste à l’écran quand la page défile', async ({
    page,
  }) => {
    /**
     * C'est LA propriété demandée, et la seule que le rendu statique ne
     * montre pas : une barre posée en haut du document et une barre flottante
     * sont identiques tant qu'on n'a pas défilé. Le jour où quelqu'un retire
     * `sticky` d'une classe utilitaire, ou pose un `overflow: hidden` sur un
     * ancêtre — ce qui suffit à désactiver `position: sticky` sans qu'aucune
     * règle ne devienne invalide — la barre repart avec le contenu et rien ne
     * le signale.
     */
    await page.goto('/fr')

    const barre = page.locator('header.nav-plein')
    await expect(barre).toBeVisible()

    await page.evaluate(() => {
      // Le défilement doux de la charte animerait le saut : on le neutralise
      // pour cette mesure, sinon on mesure une position intermédiaire.
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo(0, 4000)
    })
    await page.waitForFunction(() => window.scrollY > 600)

    const boite = await barre.boundingBox()
    expect(boite, 'la barre a disparu de la page').not.toBeNull()

    // Relatif à la fenêtre : une barre emportée par le défilement donne une
    // ordonnée franchement négative.
    expect(
      boite!.y,
      `la barre est remontée à ${boite!.y}px : elle a suivi le défilement`,
    ).toBeGreaterThanOrEqual(0)
    expect(boite!.y).toBeLessThan(48)

    /*
      Et elle reste UTILISABLE, pas seulement présente.

      Ciblé dans la barre, et pas dans la page : plusieurs de ces libellés
      figurent aussi ailleurs — dans le colophon, dans les cartes de la
      vitrine — et une assertion qui les attraperait là passerait même si la
      barre était vide.

      L'entrée visée était « Tout le catalogue ». Elle s'appelle désormais
      « Nouveautés » et pointe sur le même catalogue : le tri par défaut EST
      le plus récent d'abord, si bien que le nom décrit ce que la page montre
      sans qu'aucun paramètre ne soit nécessaire.
    */
    await expect(barre.getByRole('link', { name: 'Nouveautés' })).toBeVisible()
  })

  test('porte les quatre chemins, dans l’ordre demandé', async ({ page }) => {
    /**
     * L'ORDRE est une demande explicite, et rien d'autre ne le garde.
     *
     * Un tableau réordonné par mégarde ne casse rien : les quatre liens
     * restent valides, la barre reste jolie, et personne ne s'en aperçoit
     * avant de comparer avec une capture d'écran.
     *
     * On vérifie aussi les CIBLES, parce que c'est là que se cachent les deux
     * pièges de cette barre :
     *
     *  - « Nouveautés » vise `/catalogue` NU. `nouveautes` est le tri par
     *    défaut, et l'adresse ne le porte donc jamais ; écrire
     *    `?tri=nouveautes` fabriquerait une seconde adresse pour la même page.
     *
     *  - « Découvrir » vise `/marques`. En perdant l'entrée « Marques », cette
     *    page n'aurait plus eu aucun lien entrant depuis le site — ni la
     *    barre, ni le colophon ne la portaient — et une page indexable sans
     *    lien entrant s'effondre au référencement.
     */
    await page.goto('/fr')

    const barre = page.locator('header.nav-plein')
    const chemins = barre.locator('nav a')

    await expect(chemins).toHaveText([
      'Femmes',
      'Hommes',
      'Nouveautés',
      'Découvrir',
    ])

    await expect(chemins.nth(0)).toHaveAttribute('href', '/fr/femme')
    await expect(chemins.nth(1)).toHaveAttribute('href', '/fr/homme')
    await expect(chemins.nth(2)).toHaveAttribute('href', '/fr/catalogue')
    await expect(chemins.nth(3)).toHaveAttribute('href', '/fr/marques')
  })

  test('porte les quatre outils, et chacun mène quelque part', async ({
    page,
  }) => {
    /**
     * Les quatre outils sont des ICÔNES, et une icône muette est le défaut le
     * plus banal d'une barre de ce genre : elle se dessine, elle se clique, et
     * un lecteur d'écran n'annonce rien du tout.
     *
     * On les vise donc par leur NOM ACCESSIBLE, ce qui vérifie deux choses
     * d'un coup — que le dessin est là, et qu'il se nomme.
     *
     * Le nom du compte varie avec l'état de session : « Se connecter » ici,
     * puisque le test n'ouvre pas de session.
     */
    await page.goto('/fr')

    const barre = page.locator('header.nav-plein')

    await expect(barre.getByTitle('Ouvrir la recherche')).toBeVisible()

    for (const [nom, cible] of [
      ['Se connecter', '/fr/connexion'],
      ['Favoris', '/fr/favoris'],
      ['Panier', '/fr/panier'],
    ] as const) {
      const lien = barre.getByRole('link', { name: nom })
      await expect(lien, `l’outil « ${nom} » manque`).toBeVisible()
      await expect(lien).toHaveAttribute('href', cible)
    }
  })

  test('ne porte ni prénom, ni régie, ni déconnexion, ni langue', async ({
    page,
  }) => {
    /*
      Ces quatre-là sont descendus ailleurs — le prénom, l'accès à la régie et
      la déconnexion dans l'espace compte, la langue dans le colophon — parce
      qu'une barre de navigation porte des chemins, pas des commandes ni un
      état.

      Le test vérifie la barre CONNECTÉE, en compte administrateur : c'est le
      seul cas où les quatre existaient à la fois, donc le seul où la
      régression se verrait.
    */
    await page.goto('/fr/connexion')
    await page
      .getByLabel('Adresse e-mail')
      .filter({ visible: true })
      .first()
      .fill('admin@nina-diego.test')
    await page
      .getByLabel('Mot de passe')
      .filter({ visible: true })
      .fill(SEED_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL(/\/fr\/compte/)

    await page.goto('/fr')
    const barre = page.locator('header.nav-plein')

    // On attend que la barre reflète la session avant de conclure à une
    // absence : sans cette attente, le test passerait aussi sur une barre pas
    // encore renseignée, c'est-à-dire sur rien.
    await expect(barre.getByRole('link', { name: 'Mon compte' })).toBeVisible({
      timeout: 15_000,
    })

    await expect(
      barre.getByRole('button', { name: 'Se déconnecter' }),
    ).toHaveCount(0)
    await expect(barre.getByRole('link', { name: 'Admin' })).toHaveCount(0)
    await expect(barre.getByLabel('Langue')).toHaveCount(0)
    // « Nina » est le prénom du compte administrateur du jeu d'essai. Il
    // apparaît aussi dans la signature de la boutique, d'où la recherche
    // limitée au groupe de droite plutôt qu'à la barre entière.
    await expect(
      barre.locator('.nav-bar__tools').getByText('Nina'),
    ).toHaveCount(0)
  })
})

/*
  Le rayon des pulls sert de banc d'essai parce qu'il PORTE une photographie.
  Un rayon sans image ne remonte pas sous la barre — c'est voulu, et c'est
  expliqué dans `category-banner.tsx` — donc aucun de ces tests n'aurait de
  sens sur un rayon nu.
*/
const RAYON_AVEC_PHOTO = '/fr/c/hauts/pulls-sweats'

test.describe('La barre posée sur le bandeau', () => {
  test('vaut la constante `--nav-h`, dans toutes les largeurs de bureau', async ({
    page,
  }) => {
    /**
     * Ce test garde une ÉGALITÉ, pas une apparence.
     *
     * Le bandeau remonte d'exactement `--nav-h` pour que la photographie
     * commence au pixel zéro. La constante est écrite dans la feuille de
     * style ; la hauteur réelle de la barre, elle, dépend du contenu — quatre
     * libellés traduits, quatre outils, un nom de boutique. Les deux peuvent
     * diverger sans qu'aucune règle ne devienne invalide, et la divergence se
     * voit alors comme un filet blanc au-dessus de l'image, ou comme un
     * morceau de barre qui mange le titre.
     *
     * Le défaut a déjà eu lieu : entre 768 et 900 px, les chemins passaient
     * sur deux lignes et la barre montait à 92 px pour une constante à 84.
     *
     * Les largeurs choisies encadrent ce piège : juste au seuil, dans la
     * plage qui a failli, et deux tailles de bureau courantes.
     */
    for (const largeur of [768, 800, 900, 1280, 1440]) {
      await page.setViewportSize({ width: largeur, height: 900 })
      /*
        On n'attend PAS l'événement `load`, et ce n'est pas un raccourci.

        Ce que ce test mesure est une géométrie : la hauteur de la barre et le
        haut du bandeau. Le cadre du bandeau porte un `aspect-ratio`, donc sa
        place est réservée avant que la photographie n'arrive — les deux
        nombres sont exacts dès que les fontes le sont, ce que
        `document.fonts.ready` garantit ligne suivante.

        Attendre `load` ajoutait une dépendance à l'optimiseur d'images, et
        elle s'est révélée bloquante : cinq navigations d'affilée sur la même
        page annulent chacune les requêtes d'image de la précédente, et une
        variante annulée en cours d'optimisation n'est plus jamais servie par
        `next start` — la requête suivante pour la MÊME variante reste ouverte
        indéfiniment, donc `load` ne se déclenche pas. Vérifié : le blocage
        tombe toujours sur la même variante, et il existait déjà avant ce test.

        Il ne concerne que le serveur local : en production, `/_next/image`
        est servi par l'optimiseur de l'hébergeur, pas par ce processus.
      */
      await page.goto(RAYON_AVEC_PHOTO, { waitUntil: 'domcontentloaded' })
      await page.evaluate(() => document.fonts.ready)

      const mesure = await page.evaluate(() => {
        const barre = document.querySelector('header.nav-plein')
        const section = document.querySelector('main section')
        const constante = getComputedStyle(
          document.documentElement,
        ).getPropertyValue('--nav-h')
        // La constante est en `rem` : on la convertit dans l'unité qui sert à
        // comparer, sans supposer que la racine fait seize pixels.
        const rem = parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        )
        return {
          barre: Math.round(barre!.getBoundingClientRect().height),
          hautDuBandeau: Math.round(section!.getBoundingClientRect().top),
          constante: Math.round(parseFloat(constante) * rem),
        }
      })

      expect(
        mesure.barre,
        `à ${largeur}px la barre fait ${mesure.barre}px pour une constante de ${mesure.constante}px : la remontée du bandeau est fausse d'autant`,
      ).toBe(mesure.constante)

      // Et la photographie commence bien au bord haut de la fenêtre : c'est
      // la propriété visible, celle qui a été demandée.
      expect(
        mesure.hautDuBandeau,
        `le bandeau commence à ${mesure.hautDuBandeau}px du haut au lieu de 0`,
      ).toBe(0)
    }
  })

  test('sans fond sur l’image, blanche dès qu’on descend dessous', async ({
    page,
  }) => {
    /**
     * Les deux états demandés, et ce qui les distingue d'un décor.
     *
     * Posée sur la photographie, la barre n'a pas de fond et son encre est
     * blanche : c'est ce qui la fait se confondre dans l'image. Sous l'image,
     * elle redevient une barre — fond blanc, encre sombre — sinon elle
     * disparaîtrait purement et simplement au-dessus du catalogue, qui est
     * blanc lui aussi.
     *
     * On mesure le style CALCULÉ et non une capture : c'est la seule façon de
     * distinguer « transparente » de « blanche sur une photo claire ».
     */
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(RAYON_AVEC_PHOTO)
    await page.waitForLoadState('load')

    const etat = () =>
      page.evaluate(() => {
        const barre = document.querySelector('header.nav-plein')!
        const lien = barre.querySelector('.nav-bar__nav a')!
        return {
          fond: getComputedStyle(barre).backgroundColor,
          encre: getComputedStyle(lien).color,
        }
      })

    const posee = await etat()
    expect(
      posee.fond,
      `la barre porte un fond (${posee.fond}) alors qu’elle est sur la photographie`,
    ).toBe('rgba(0, 0, 0, 0)')
    expect(posee.encre).toBe('rgb(255, 255, 255)')

    // Assez bas pour que le bas du bandeau passe au-dessus de la barre.
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo(0, 900)
    })
    await expect
      .poll(async () => (await etat()).fond, {
        message: 'la barre est restée sans fond sous l’image',
      })
      .not.toBe('rgba(0, 0, 0, 0)')

    const descendue = await etat()
    expect(descendue.encre).not.toBe('rgb(255, 255, 255)')

    // Et l'on revient à l'état posé en remontant : une bascule à sens unique
    // laisserait une barre blanche sur la photographie après tout retour en
    // haut de page — par le clavier, par un ancrage, ou par le bouton retour.
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect
      .poll(async () => (await etat()).fond, {
        message: 'la barre a gardé son fond alors qu’on est revenu sur l’image',
      })
      .toBe('rgba(0, 0, 0, 0)')
  })

  test('reprend un fond blanc au survol', async ({ page }) => {
    /**
     * Demandé tel quel : « quand on passe dessus un fond blanc doit
     * apparaître derrière ». Ce n'est pas qu'un effet — c'est l'état de
     * LECTURE. Une barre sans fond se lit grâce à une ombre portée sur des
     * lettres blanches, ce qui suffit à repérer les chemins mais pas à les
     * lire confortablement. Au moment où l'on vient cliquer, le fond revient.
     */
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(RAYON_AVEC_PHOTO)
    await page.waitForLoadState('load')

    await page.locator('header.nav-plein').hover()

    await expect
      .poll(
        async () =>
          page.evaluate(
            () =>
              getComputedStyle(document.querySelector('header.nav-plein')!)
                .backgroundColor,
          ),
        { message: 'la barre est restée transparente sous le pointeur' },
      )
      .not.toBe('rgba(0, 0, 0, 0)')
  })

  test.describe('sans JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('la barre reste blanche, donc lisible', async ({ page }) => {
      /**
       * La dégradation, et pourquoi elle va dans CE sens.
       *
       * L'état posé est obtenu sous `@media (scripting: enabled)`. Script
       * coupé, la règle entière est ignorée : la barre garde son fond blanc et
       * son encre sombre, et la photographie commence simplement sous elle.
       *
       * L'inverse aurait été un défaut grave : une barre transparente à
       * l'encre blanche, sans le script qui la repeint quand on descend,
       * deviendrait invisible sur le catalogue dès le premier défilement. Ce
       * test tient donc le SENS de la dégradation, pas seulement son
       * existence.
       */
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(RAYON_AVEC_PHOTO)
      await page.waitForLoadState('load')

      const fond = await page.evaluate(
        () =>
          getComputedStyle(document.querySelector('header.nav-plein')!)
            .backgroundColor,
      )
      expect(
        fond,
        'sans script, la barre est transparente : la navigation disparaîtra sur le catalogue',
      ).not.toBe('rgba(0, 0, 0, 0)')
    })
  })
})

test.describe('La colonne de contenu', () => {
  test('est bornée, et bornée à la valeur du jeton', async ({ page }) => {
    /**
     * Ce test garde une PANNE SILENCIEUSE, pas une largeur.
     *
     * La colonne était écrite en dur dix-huit fois ; elle vient d'être
     * centralisée dans le jeton `--colonne`, lu par les classes utilitaires
     * sous la forme `max-w-[var(--colonne)]`. C'est là que se cache le piège :
     * une classe utilitaire dont la valeur ne résout pas ne produit AUCUNE
     * règle, sans erreur, sans avertissement. Le jeton renommé ou supprimé, la
     * borne disparaît — et le site s'étale sur toute la largeur de l'écran,
     * fiches comprises, sans que rien ne casse ni qu'aucun test ne tombe.
     *
     * On mesure donc dans une fenêtre PLUS LARGE que la borne : c'est la seule
     * façon de distinguer « la colonne est bornée » de « la fenêtre est trop
     * étroite pour qu'on le voie ».
     */
    await page.setViewportSize({ width: 1800, height: 900 })
    await page.goto('/fr/catalogue')
    await page.waitForLoadState('load')

    const mesure = await page.evaluate(() => {
      const racine = getComputedStyle(document.documentElement)
      const rem = parseFloat(racine.fontSize)
      const jeton = racine.getPropertyValue('--colonne').trim()
      const colonne = document.querySelector('main .mx-auto')
      return {
        largeur: Math.round(colonne!.getBoundingClientRect().width),
        attendue: Math.round(parseFloat(jeton) * rem),
        jeton,
      }
    })

    expect(mesure.jeton, 'le jeton --colonne a disparu').not.toBe('')
    expect(
      mesure.largeur,
      `la colonne fait ${mesure.largeur}px pour un jeton de ${mesure.attendue}px : la borne ne s’applique plus`,
    ).toBe(mesure.attendue)
  })
})

test.describe('Le visuel d’arrivée', () => {
  for (const [nom, viewport, plafond] of [
    ['bureau', { width: 1280, height: 800 }, 0.8],
    ['téléphone', { width: 390, height: 844 }, 0.62],
  ] as const) {
    test(`occupe la bonne part de l’écran en ${nom}`, async ({ page }) => {
      /**
       * Ce que ce test tient, et pourquoi les deux bornes sont différentes.
       *
       * En BUREAU, la borne haute est à 80 % : elle laisse la marge d’un titre
       * qui passe sur trois lignes — ce qui arrive en allemand avant d’arriver
       * en français — tout en interdisant la dérive vers le plein écran. Un
       * bandeau qui remplit la fenêtre ne montre aucune pièce, et un visiteur
       * qui ne voit pas de produit s’en va.
       *
       * En TÉLÉPHONE, la borne descend à 62 % pour la même raison, en plus
       * pressant : c’est l’écran par lequel la boutique est réellement
       * découverte, depuis un lien social. La première rangée du catalogue doit
       * dépasser sous le pli.
       *
       * -----------------------------------------------------------------------
       * Le MÉCANISME a changé, la règle non
       * -----------------------------------------------------------------------
       * La hauteur venait d’un `min-height` en unités de fenêtre. Elle vient
       * maintenant d’une PROPORTION — un cadre 16/9 pleine largeur, choisi par
       * la propriétaire — bornée par un plafond.
       *
       * C’est ce test qui a montré que la proportion seule ne suffisait pas :
       * sur 1280 × 800, 16/9 fait 720 px, soit 90 % de la vue, et la première
       * pièce passait sous le pli. Le plafond est né de cet échec-là. Il ne
       * mord que sur les fenêtres basses ; au-delà de 1024 px de haut, la
       * proportion est exacte.
       *
       * On mesure la hauteur RENDUE, jamais la valeur CSS : entre le plancher,
       * la proportion et le plafond, trois règles se disputent cette hauteur,
       * et seule celle que le navigateur applique compte.
       */
      await page.setViewportSize(viewport)
      await page.goto('/fr')
      await page.waitForLoadState('load')
      await page.evaluate(() => document.fonts.ready)

      const banniere = page.locator('main section').first()
      const boite = await banniere.boundingBox()
      expect(boite, 'le visuel d’arrivée est introuvable').not.toBeNull()

      const part = boite!.height / viewport.height
      expect(
        part,
        `le visuel occupe ${Math.round(part * 100)} % de la fenêtre, le plafond est ${Math.round(plafond * 100)} %`,
      ).toBeLessThanOrEqual(plafond)

      // Et il occupe vraiment la place demandée : un bandeau qui s’effondre à
      // deux cents pixels passerait la borne haute sans rien montrer.
      expect(
        part,
        `le visuel n’occupe que ${Math.round(part * 100)} % de la fenêtre`,
      ).toBeGreaterThan(0.45)
    })
  }

  test('porte un titre, une promesse et UN seul appel', async ({ page }) => {
    // Deux boutons concurrents dans un premier écran font arbitrer au lieu
    // d’avancer. La règle est facile à défaire — on ajoute « en savoir plus »
    // à côté — et rien ne la rappelle.
    await page.goto('/fr')

    const banniere = page.locator('main section').first()
    await expect(banniere.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(
      banniere.getByRole('link', { name: 'Voir les pièces disponibles' }),
    ).toBeVisible()

    // Sans visuel réglé, la vitrine montre les dernières pièces entrées en
    // étiquettes volantes, et chacune est un lien vers SA fiche. Ce ne sont
    // pas des appels concurrents — on ne choisit pas entre « voir les pièces »
    // et une pièce — mais la règle reste : en dehors des fiches, UN seul lien.
    const cibles = await banniere
      .getByRole('link')
      .evaluateAll((liens) =>
        liens.map((lien) => new URL((lien as HTMLAnchorElement).href).pathname),
      )
    const appels = cibles.filter((chemin) => !chemin.startsWith('/fr/a/'))
    expect(appels).toEqual(['/fr/catalogue'])
  })
})

test.describe('Connexion', () => {
  test('une page protégée renvoie vers la connexion', async ({ page }) => {
    await page.goto('/fr/compte')
    await expect(page).toHaveURL(/\/fr\/connexion/)
  })

  test('refuse un mot de passe incorrect sans révéler si le compte existe', async ({
    page,
  }) => {
    await page.goto('/fr/connexion')

    await page
      .getByLabel('Adresse e-mail')
      .filter({ visible: true })
      .first()
      .fill('client@nina-diego.test')
    await page
      .getByLabel('Mot de passe')
      .filter({ visible: true })
      .fill('mauvais-mot-de-passe')
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(
      page.getByText('Adresse e-mail ou mot de passe incorrect.'),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/fr\/connexion/)
  })

  test('connecte un compte client et ouvre son espace', async ({ page }) => {
    await page.goto('/fr/connexion')

    await page
      .getByLabel('Adresse e-mail')
      .filter({ visible: true })
      .first()
      .fill('client@nina-diego.test')
    await page
      .getByLabel('Mot de passe')
      .filter({ visible: true })
      .fill(SEED_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(page).toHaveURL(/\/fr\/compte/)
    // Par rôle : `getByText` attraperait aussi l'annonceur de route de Next,
    // qui recopie le titre de la page dans une région live.
    await expect(
      page.getByRole('heading', { name: 'Bonjour Diego' }),
    ).toBeVisible()

    /*
      La barre doit refléter la session, alors même que l'accueil est servi
      depuis le cache statique.

      C'est précisément pour cela que l'entrée n'apparaît pas dans le HTML :
      elle attend l'hydratation, puis la réponse de `/api/session`. Deux allers
      supplémentaires, dont un aller-retour réseau — le délai par défaut de
      cinq secondes suffit sur une machine au repos, pas sur une machine qui
      exécute cent tests en parallèle. Le test tombait alors sur une barre
      simplement pas encore à jour, ce qui n'apprenait rien.

      Ce qui bascule n'est plus un bouton de déconnexion mais le libellé de
      l'entrée de compte : « Se connecter » devient « Mon compte ».
    */
    await page.goto('/fr')
    const barre = page.locator('header.nav-plein')
    await expect(barre.getByRole('link', { name: 'Mon compte' })).toBeVisible({
      timeout: 15_000,
    })
    await expect(barre.getByRole('link', { name: 'Se connecter' })).toHaveCount(
      0,
    )
  })

  test('un compte admin voit l’accès au back-office, pas un client', async ({
    page,
  }) => {
    await page.goto('/fr/connexion')
    await page
      .getByLabel('Adresse e-mail')
      .filter({ visible: true })
      .first()
      .fill('admin@nina-diego.test')
    await page
      .getByLabel('Mot de passe')
      .filter({ visible: true })
      .fill(SEED_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(page).toHaveURL(/\/fr\/compte/)
    await expect(page.getByText('Administration')).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Accéder au back-office' }),
    ).toBeVisible()
  })

  test('la déconnexion referme la session', async ({ page }) => {
    await page.goto('/fr/connexion')
    await page
      .getByLabel('Adresse e-mail')
      .filter({ visible: true })
      .first()
      .fill('client@nina-diego.test')
    await page
      .getByLabel('Mot de passe')
      .filter({ visible: true })
      .fill(SEED_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL(/\/fr\/compte/)

    /*
      La déconnexion vit maintenant DANS l'espace compte, en bas, et non plus
      dans la barre de navigation. Elle y est servie par le rendu de la page :
      pas d'attente d'hydratation, le bouton est dans le HTML.

      C'est un vrai formulaire posté vers une action serveur. Le rendu qui suit
      ne trouve plus de session et redirige vers la connexion — la
      déconnexion se PROUVE donc par cette redirection, sans qu'on ait à
      guetter un état côté client.
    */
    const signOut = page.getByRole('button', { name: 'Se déconnecter' })
    await expect(signOut).toBeVisible()
    await signOut.click()

    await expect(page).toHaveURL(/\/fr\/connexion/, { timeout: 15_000 })

    // Et le cookie est bien mort côté serveur, pas seulement oublié par la
    // page : on redemande une page protégée.
    await expect(async () => {
      await page.goto('/fr/compte')
      await expect(page).toHaveURL(/\/fr\/connexion/)
    }).toPass({ timeout: 15_000 })
  })
})

test.describe('Étanchéité des données privées', () => {
  test('aucun champ privé dans la réponse de session', async ({ request }) => {
    const response = await request.get('/api/session')
    const body = await response.text()

    for (const field of [
      'costCents',
      'floorPriceCents',
      'passwordHash',
      'internalNotes',
    ]) {
      expect(body).not.toContain(field)
    }
  })

  test('le HTML public ne contient aucun coût d’achat', async ({ page }) => {
    await page.goto('/fr')
    const html = await page.content()

    expect(html).not.toContain('costCents')
    expect(html).not.toContain('floorPriceCents')
    expect(html).not.toContain('internalNotes')
  })
})
