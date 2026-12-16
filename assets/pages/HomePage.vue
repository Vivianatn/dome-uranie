<template>
<div class="accueil-decor" aria-hidden="true">
        <div class="accueil-decor__voile accueil-decor__voile--parcours"></div>
        <div class="accueil-decor__voile accueil-decor__voile--infos"></div>
        <div class="accueil-decor__voile accueil-decor__voile--groupes"></div>
        <img class="accueil-decor__frise accueil-decor__frise--1" src="/images/ornements/frise.svg" alt="">
        <img class="accueil-decor__frise accueil-decor__frise--2" src="/images/ornements/frise.svg" alt="">
        <img class="accueil-decor__saturne" src="/images/illustrations/saturne.svg" alt="">
        <img class="accueil-decor__etoiles" src="/images/illustrations/etoiles-marge.svg" alt="">
    </div>

        <section class="accueil-hero" aria-labelledby="hero-titre">
        <h1 id="hero-titre">Dôme Uranie</h1>
        <p class="accueil-hero__slogan">Le ciel est à portée de regard.</p>

        <figure class="accueil-hero__dome">
            <img src="/images/photos/illustration-dome.webp" alt="">
        </figure>
        <div class="accueil-hero__cadre" aria-hidden="true"></div>

        <div class="cartouche cartouche--ciel">
            <p class="cartouche__titre"><span aria-hidden="true">☽&nbsp;</span> Ciel du jour</p>
            <p class="cartouche__valeur">Ciel dégagé</p>
            <p class="cartouche__detail">Levez les yeux.</p>
        </div>
        <div class="cartouche cartouche--statut">
            <p class="cartouche__titre"><span aria-hidden="true">●&nbsp;</span> Statut du jour</p>
            <p class="cartouche__valeur">Ouvert</p>
            <p class="cartouche__detail">14h 00 – 23 h 00</p>
        </div>
    </section>

        <section class="parcours" aria-labelledby="parcours-titre">
        <h2 id="parcours-titre">Choisissez votre parcours</h2>

        <article class="parcours__carte parcours__carte--explorateurs">
            <img class="parcours__nuage" src="/images/decor/nuage-a.webp" alt="">
            <img class="parcours__mascotte" src="/images/mascottes/pirate.webp" alt="">
            <p class="parcours__type">Parcours enfant</p>
            <h3>Explorateurs</h3>
            <p class="parcours__texte">Je viens pour jouer &amp; explorer !</p>
            <a href="/enfants">Explorer&nbsp; <span aria-hidden="true">↗</span></a>
        </article>

        <article class="parcours__carte parcours__carte--observateurs">
            <img class="parcours__nuage" src="/images/decor/nuage-b.webp" alt="">
            <img class="parcours__mascotte" src="/images/mascottes/uranie.webp" alt="">
            <p class="parcours__type">Parcours adulte</p>
            <h3>Observateurs</h3>
            <p class="parcours__texte">Je viens pour m’informer, réserver.</p>
            <a href="/adultes">Observer&nbsp; <span aria-hidden="true">↗</span></a>
        </article>
    </section>

        <section class="a-propos" aria-labelledby="a-propos-titre">
        <img class="a-propos__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <img class="a-propos__medaillon" src="/images/illustrations/uranie-et-pirate-medaillon.webp" alt="Uranie et le pirate, les mascottes du dôme">
        <span class="a-propos__etoile a-propos__etoile--1" aria-hidden="true">✦</span>
        <span class="a-propos__etoile a-propos__etoile--2" aria-hidden="true">✧</span>

        <h2 id="a-propos-titre">Qui sommes-nous ?</h2>
        <p class="a-propos__accroche">À Uranie, on lève les yeux ensemble.</p>
        <p class="a-propos__texte">
            Chez URANIE, on pense que l'espace n'est pas réservé aux spécialistes. Sous notre dôme, des médiateurs
            passionnés vous racontent le ciel simplement, sans jargon et sans question bête. Les enfants rejoignent
            l'équipage et partent en mission avec leur mascotte, pendant que les ados et les adultes découvrent
            l'astronomie autrement, en séance ou en soirée d'observation. Notre promesse : l'espace, sans prise de
            tête, avec une vraie rigueur scientifique derrière.
        </p>
    </section>

        <section class="infos" aria-labelledby="infos-titre">
        <p class="sur-titre">Préparer sa visite</p>
        <h2 id="infos-titre">Informations essentielles</h2>

        <div class="infos__bloc infos__bloc--horaires">
            <h3>Horaires de la saison actuelle</h3>
            <ul>
                <li>Lundi, Mardi, Mercredi · 14 h 00 – 20 h 00</li>
                <li>Jeudi · 14 h 00 – 23 h 00</li>
                <li>Vendredi · 14 h 00 – 23 h 00</li>
                <li>Samedi · 14 h 00 – 23 h 00</li>
            </ul>
        </div>

        <div class="infos__bloc infos__bloc--adresse">
            <h3>Adresse</h3>
            <address>
                142 Chemin des Marmottes<br>
                Chalet L'Édelweiss<br>
                73400 Ugine<br>
                France
            </address>
        </div>

        <div class="infos__bloc infos__bloc--tarifs">
            <h3>Tarifs</h3>
            <table class="tableau-tarifs">
                <tbody>
                    <tr>
                        <th scope="row">Tarif enfant</th>
                        <td>À partir de 6 €</td>
                    </tr>
                    <tr>
                        <th scope="row">Tarif adulte <span>À partir de 13 ans</span></th>
                        <td>À partir de 10 €</td>
                    </tr>
                    <tr>
                        <th scope="row">Tarif famille <span>2 adultes et 1 à 3 enfants</span></th>
                        <td>À partir de 28 €</td>
                    </tr>
                    <tr>
                        <th scope="row">Tarif scolaire et groupes</th>
                        <td>Sur devis</td>
                    </tr>
                    <tr>
                        <th scope="row">Tarif réduit</th>
                        <td>À partir de 8 €</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <a class="bouton-nuit infos__plus" href="/infos-pratiques">Plus d’infos &amp; Accessibilité</a>
    </section>

        <section class="seances" aria-labelledby="seances-titre">
        <p class="sur-titre">Le programme du dôme</p>
        <h2 id="seances-titre">Prochaines séances</h2>
        <img class="seances__separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">

        <ul class="seances__liste">
            <li>
                <article class="carte-seance">
                    <div class="carte-seance__illustration carte-seance__illustration--lune">
                        <img src="/images/photos/horloge-astronomique.webp" alt="">
                    </div>
                    <p class="carte-seance__ruban"><span>New</span><span class="visuellement-cache"> : nouveauté</span></p>
                    <div class="carte-seance__entete">
                        <p class="carte-seance__planete">N°1 / Lune</p>
                        <h3 class="carte-seance__titre">La lune de près</h3>
                    </div>
                    <div class="carte-seance__infos">
                        <div class="carte-seance__resume">
                            <p>Explorez les cratères de la Lune et découvrez ses différentes phases.</p>
                            <a href="/billetterie">Lire plus<span class="visuellement-cache"> sur « La lune de près »</span></a>
                        </div>
                        <div class="carte-seance__creneau">
                            <div>
                                <p class="carte-seance__date">Lundi. 8 sept.</p>
                                <p class="carte-seance__horaire">14 h 00</p>
                            </div>
                            <p class="carte-seance__places">24 places restantes</p>
                        </div>
                        <hr>
                        <div class="carte-seance__achat">
                            <p class="carte-seance__tarif">À partir de <strong>8 €</strong></p>
                            <a class="carte-seance__bouton" href="/billetterie">Réserver<span class="visuellement-cache"> « La lune de près »</span></a>
                        </div>
                    </div>
                </article>
            </li>
            <li>
                <article class="carte-seance">
                    <div class="carte-seance__illustration carte-seance__illustration--constellations">
                        <img src="/images/photos/carte-constellations.webp" alt="">
                    </div>
                    <div class="carte-seance__entete">
                        <p class="carte-seance__planete">N°2 / Constellations</p>
                        <h3 class="carte-seance__titre">Cartes du ciel</h3>
                    </div>
                    <div class="carte-seance__infos">
                        <div class="carte-seance__resume">
                            <p>Apprenez à lire une carte du ciel et à reconnaître les constellations.</p>
                            <a href="/billetterie">Lire plus<span class="visuellement-cache"> sur « Cartes du ciel »</span></a>
                        </div>
                        <div class="carte-seance__creneau">
                            <div>
                                <p class="carte-seance__date">Vendredi. 11 sept.</p>
                                <p class="carte-seance__horaire">16 h 30</p>
                            </div>
                            <p class="carte-seance__places">12 places restantes</p>
                        </div>
                        <hr>
                        <div class="carte-seance__achat">
                            <p class="carte-seance__tarif">À partir de <strong>10 €</strong></p>
                            <a class="carte-seance__bouton" href="/billetterie">Réserver<span class="visuellement-cache"> « Cartes du ciel »</span></a>
                        </div>
                    </div>
                </article>
            </li>
            <li>
                <article class="carte-seance">
                    <div class="carte-seance__illustration carte-seance__illustration--planetes">
                        <img src="/images/photos/paysage.webp" alt="">
                    </div>
                    <div class="carte-seance__entete">
                        <p class="carte-seance__planete">N°3 / Planètes</p>
                        <h3 class="carte-seance__titre">Aux confins du Système solaire</h3>
                    </div>
                    <div class="carte-seance__infos">
                        <div class="carte-seance__resume">
                            <p>Découvrez les planètes géantes et les mondes glacés du Système solaire.</p>
                            <a href="/billetterie">Lire plus<span class="visuellement-cache"> sur « Aux confins du Système solaire »</span></a>
                        </div>
                        <div class="carte-seance__creneau">
                            <div>
                                <p class="carte-seance__date">Samedi. 12 sept.</p>
                                <p class="carte-seance__horaire">18 h 00</p>
                            </div>
                            <p class="carte-seance__places">32 places restantes</p>
                        </div>
                        <hr>
                        <div class="carte-seance__achat">
                            <p class="carte-seance__tarif">À partir de <strong>8 €</strong></p>
                            <a class="carte-seance__bouton" href="/billetterie">Réserver<span class="visuellement-cache"> « Aux confins du Système solaire »</span></a>
                        </div>
                    </div>
                </article>
            </li>
        </ul>

        <div class="carrousel-points" role="group" aria-label="Pages des séances">
            <button type="button" aria-label="Page 1" aria-current="true"></button>
            <button type="button" aria-label="Page 2"></button>
            <button type="button" aria-label="Page 3"></button>
            <button type="button" aria-label="Page 4"></button>
            <button type="button" aria-label="Page 5"></button>
        </div>

        <a class="bouton-nuit seances__tout" href="/calendrier">Voir toutes les séances&nbsp; <span aria-hidden="true">↗</span></a>
    </section>

        <section class="groupes" aria-labelledby="groupes-titre">
        <h2 id="groupes-titre">Groupes, familles et écoles</h2>
        <p class="groupes__texte">
            Une sortie sous les étoiles pour regarder, questionner et découvrir ensemble. Séances sous le dôme et
            ateliers d’astronomie s’adaptent à l’âge et à la curiosité de votre groupe.
        </p>
        <a class="bouton-nuit groupes__bouton" href="/famille-et-groupes">Découvrir les visites de groupe&nbsp; <span aria-hidden="true">↗</span></a>

        <div class="galerie">
            <img class="decor-coin decor-coin--haut-gauche" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="decor-coin decor-coin--haut-droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <figure class="galerie__famille">
                <img src="/images/photos/seance-en-famille.webp" alt="Une famille assiste à une séance sous le dôme">
                <figcaption>Sous le dôme</figcaption>
            </figure>
            <figure class="galerie__atelier">
                <img src="/images/photos/atelier-scolaire.webp" alt="Une classe participe à un atelier d’astronomie">
                <figcaption>En atelier</figcaption>
            </figure>
        </div>
    </section>

        <section class="newsletter-boutique">
        <div class="newsletter" aria-labelledby="newsletter-titre" role="region">
            <img class="newsletter__illustration" src="/images/illustrations/lettre-celeste.svg" alt="">
            <h2 id="newsletter-titre">Newsletter</h2>
            <p class="newsletter__texte">De nouvelles séances, des rendez-vous sous le dôme et une curiosité du ciel, directement dans votre boîte mail.</p>

            <form class="newsletter__formulaire" method="post" action="#">
                <label for="newsletter-email">Votre adresse e-mail</label>
                <input id="newsletter-email" name="email" type="email" placeholder="vous@exemple.fr" autocomplete="email" required>
                <button type="submit">S’inscrire</button>
            </form>

            <img class="decor-coin decor-coin--bas-gauche" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="decor-coin decor-coin--bas-droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
        </div>

        <div class="boutique-accueil" aria-labelledby="boutique-titre" role="region">
            <h2 id="boutique-titre">La boutique Uranie</h2>
            <p class="boutique-accueil__texte">Un morceau de ciel à emporter.</p>

            <ul class="boutique-accueil__produits">
                <li>
                    <a href="/boutique">
                        <img src="/images/boutique/carte-du-ciel.webp" alt="">
                        <span>Carte du ciel</span>
                    </a>
                </li>
                <li>
                    <a href="/boutique">
                        <img src="/images/boutique/carnet-lunaire.webp" alt="">
                        <span>Carnet lunaire</span>
                    </a>
                </li>
                <li>
                    <a href="/boutique">
                        <img src="/images/boutique/affiche-saturne.webp" alt="">
                        <span>Affiche Saturne</span>
                    </a>
                </li>
            </ul>
            <a class="boutique-accueil__lien" href="/boutique">Toute la boutique&nbsp; <span aria-hidden="true">↗</span></a>
            <button class="boutique-accueil__fleche boutique-accueil__fleche--precedent" type="button" aria-label="Produit précédent">‹</button>
            <button class="boutique-accueil__fleche boutique-accueil__fleche--suivant" type="button" aria-label="Produit suivant">›</button>

            <img class="decor-coin decor-coin--bas-gauche" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="decor-coin decor-coin--bas-droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
        </div>
    </section>
</template>
