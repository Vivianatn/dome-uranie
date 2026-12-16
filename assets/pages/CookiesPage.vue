<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                        <li aria-current="page">Cookies</li>
        </ol>
    </nav>
    <h1 id="titre-page">Gestion des cookies</h1>
    <p class="en-tete-page__intro">Choisissez les cookies que vous acceptez. Seuls les cookies indispensables sont activés sans votre accord.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="page-legale">
        <aside class="page-legale__colonne">
            <nav class="sommaire" aria-labelledby="sommaire-titre">
                <h2 id="sommaire-titre" class="sur-titre">Sommaire</h2>
                <ol>
                    <li><a href="#article-01">Qu’est-ce qu’un cookie ?</a></li>
                    <li><a href="#article-02">Les cookies que nous utilisons</a></li>
                    <li><a href="#article-03">Votre consentement</a></li>
                    <li><a href="#article-04">Paramétrer votre navigateur</a></li>
                </ol>
            </nav>
            <div class="une-question">
    <h2>Une question ?</h2>
    <p>Écrivez à notre équipe, nous répondons sous 48 h ouvrées.</p>
    <a class="bouton-contour" href="/contact">Nous contacter <span aria-hidden="true">→</span></a>
</div>
<button class="bouton-contour" type="button" onclick="window.print()">
    <span aria-hidden="true">⎙</span> Imprimer ou télécharger en PDF
</button>
        </aside>

        <div class="page-legale__articles">
            <p class="mise-a-jour">Dernière mise à jour : <time datetime="2026-12-11">11 décembre 2026</time></p>

                        <section class="reglages-cookies" aria-labelledby="cookies-choix">
                <p class="sur-titre">Vos choix</p>
                <h2 id="cookies-choix">Gérer mes cookies</h2>
                <form method="post">
                    <div class="categorie-cookie">
                        <label class="interrupteur interrupteur--fixe">
                            <input class="visuellement-cache" type="checkbox" role="switch" checked disabled aria-describedby="cookie-indispensables">
                            <span><strong>Indispensables</strong><span class="interrupteur__aide" id="cookie-indispensables">Connexion, panier, sécurité. Le site ne peut pas fonctionner sans eux.</span></span>
                </label>
                        <p class="pastille-fixe">Toujours actifs</p>
                    </div>
                    <div class="categorie-cookie">
                        <label class="interrupteur">
                            <input name="audience" type="checkbox" role="switch" aria-describedby="cookie-audience">
                            <span><strong>Mesure d’audience</strong><span class="interrupteur__aide" id="cookie-audience">Compter les visites, anonymement, pour améliorer le site.</span></span>
                </label>
                    </div>
                    <div class="categorie-cookie">
                        <label class="interrupteur">
                            <input name="externes" type="checkbox" role="switch" aria-describedby="cookie-externes">
                            <span><strong>Contenus externes</strong><span class="interrupteur__aide" id="cookie-externes">Afficher la carte interactive et les vidéos.</span></span>
                </label>
                    </div>
                    <div class="categorie-cookie">
                        <label class="interrupteur">
                            <input name="personnalisation" type="checkbox" role="switch" aria-describedby="cookie-perso" checked>
                            <span><strong>Personnalisation</strong><span class="interrupteur__aide" id="cookie-perso">Retenir vos préférences d’affichage et d’accessibilité.</span></span>
                </label>
                    </div>

                    <div class="formulaire__actions">
                        <button class="bouton-contour" type="submit" name="choix" value="refuser">Tout refuser</button>
                        <button class="bouton-contour" type="submit" name="choix" value="accepter">Tout accepter</button>
                        <button class="bouton-dore" type="submit" name="choix" value="enregistrer">Enregistrer mes choix</button>
                    </div>
                    <p class="reglages-cookies__note">
                        Refuser est aussi simple qu’accepter. Vous pouvez changer d’avis à tout moment depuis le lien « Cookies » en bas de chaque page.
                    </p>
                </form>
            </section>

            <article id="article-01">
                <h2>01&nbsp; ·&nbsp; Qu’est-ce qu’un cookie ?</h2>
                <p>Un cookie est un petit fichier déposé sur votre appareil quand vous visitez un site. Il permet par exemple de garder votre panier ou de retenir vos préférences.</p>
            </article>

            <article id="article-02">
                <h2>02&nbsp; ·&nbsp; Les cookies que nous utilisons</h2>
                <p>Voici la liste complète, avec leur rôle et leur durée de conservation :</p>
                <table class="tableau-cookies">
                    <thead>
                        <tr>
                            <th scope="col">Nom</th>
                            <th scope="col">Rôle</th>
                            <th scope="col">Catégorie</th>
                            <th scope="col">Durée</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th scope="row">uranie_session</th>
                            <td>Garder votre connexion et votre panier</td>
                            <td>Indispensable</td>
                            <td>Session</td>
                        </tr>
                        <tr>
                            <th scope="row">uranie_consent</th>
                            <td>Mémoriser vos choix de cookies</td>
                            <td>Indispensable</td>
                            <td>6 mois</td>
                        </tr>
                        <tr>
                            <th scope="row">uranie_a11y</th>
                            <td>Retenir vos réglages d’accessibilité</td>
                            <td>Personnalisation</td>
                            <td>12 mois</td>
                        </tr>
                        <tr>
                            <th scope="row">_audience</th>
                            <td>Mesurer la fréquentation, anonymement</td>
                            <td>Audience</td>
                            <td>13 mois</td>
                        </tr>
                        <tr>
                            <th scope="row">map_embed</th>
                            <td>Afficher la carte interactive</td>
                            <td>Contenus externes</td>
                            <td>[à compléter]</td>
                        </tr>
                    </tbody>
                </table>
            </article>

            <article id="article-03">
                <h2>03&nbsp; ·&nbsp; Votre consentement</h2>
                <p>Au premier passage, un bandeau vous demande votre accord. Sans réponse de votre part, aucun cookie facultatif n’est déposé.</p>
                <p>Votre choix est conservé 6 mois, puis nous vous le redemandons.</p>
            </article>

            <article id="article-04">
                <h2>04&nbsp; ·&nbsp; Paramétrer votre navigateur</h2>
                <p>Vous pouvez aussi bloquer ou supprimer les cookies depuis les réglages de votre navigateur. Certaines fonctions du site (panier, connexion) ne marcheront alors plus.</p>
            </article>
        </div>
    </section>
</template>
