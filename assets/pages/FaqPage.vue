<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                        <li aria-current="page">FAQ</li>
        </ol>
    </nav>
    <h1 id="titre-page">Questions fréquentes</h1>
    <p class="en-tete-page__intro">Les réponses aux questions qu’on nous pose le plus souvent. Touchez une question pour lire la réponse.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="faq">
        <aside class="faq__colonne">
            <nav class="carte" aria-labelledby="faq-rubriques">
                <h2 id="faq-rubriques" class="sur-titre">Rubriques</h2>
                <ul>
                    <li><a href="#rubrique-reservations" aria-current="true">Réservations et billets <span>3</span></a></li>
                    <li><a href="#rubrique-sur-place">Sur place <span>3</span></a></li>
                    <li><a href="#rubrique-enfants">Enfants, groupes et écoles <span>2</span></a></li>
                    <li><a href="#rubrique-boutique">Boutique et commandes <span>2</span></a></li>
                    <li><a href="#rubrique-accessibilite">Accessibilité <span>2</span></a></li>
                </ul>
            </nav>

            <div class="une-question">
                <h2>Vous n’avez pas trouvé ?</h2>
                <p>Notre équipe vous répond sous 48 h ouvrées.</p>
                <a class="bouton-dore" href="/contact">Nous écrire</a>
            </div>
        </aside>

        <div class="faq__questions">
            <form class="champ champ--recherche" role="search" onsubmit="return false">
                <label for="faq-recherche">Rechercher dans la FAQ</label>
                <input id="faq-recherche" name="q" type="search" placeholder="Ex : bébé, remboursement, parking…">
            </form>

                        <section id="rubrique-reservations" aria-labelledby="titre-reservations">
                <h2 id="titre-reservations" class="sur-titre">Réservations et billets</h2>
                <details open>
                    <summary>Comment réserver une séance ?</summary>
                    <p>En ligne depuis la Billetterie, à l’accueil ou par téléphone. Vous recevez vos e-billets par e-mail et dans votre espace client.</p>
                </details>
                <details id="faq-modifier">
                    <summary>Puis-je modifier ou annuler ma réservation ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details>
                    <summary>Dois-je imprimer mon billet ?</summary>
                    <p>[à compléter]</p>
                </details>
            </section>

            <section id="rubrique-sur-place" aria-labelledby="titre-sur-place">
                <h2 id="titre-sur-place" class="sur-titre">Sur place</h2>
                <details>
                    <summary>À quelle heure arriver ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details id="faq-bebe">
                    <summary>Puis-je venir avec un bébé ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details>
                    <summary>Y a-t-il un parking ?</summary>
                    <p>[à compléter]</p>
                </details>
            </section>

            <section id="rubrique-enfants" aria-labelledby="titre-enfants">
                <h2 id="titre-enfants" class="sur-titre">Enfants, groupes et écoles</h2>
                <details>
                    <summary>Comment réserver pour une classe ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details>
                    <summary>Organisez-vous des anniversaires ?</summary>
                    <p>[à compléter]</p>
                </details>
            </section>

            <section id="rubrique-boutique" aria-labelledby="titre-boutique">
                <h2 id="titre-boutique" class="sur-titre">Boutique et commandes</h2>
                <details id="faq-retrait">
                    <summary>Où retirer ma commande ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details>
                    <summary>Puis-je retourner un article ?</summary>
                    <p>[à compléter]</p>
                </details>
            </section>

            <section id="rubrique-accessibilite" aria-labelledby="titre-accessibilite">
                <h2 id="titre-accessibilite" class="sur-titre">Accessibilité</h2>
                <details>
                    <summary>Le dôme est-il accessible en fauteuil ?</summary>
                    <p>[à compléter]</p>
                </details>
                <details>
                    <summary>Proposez-vous des séances adaptées ?</summary>
                    <p>[à compléter]</p>
                </details>
            </section>
        </div>
    </section>
</template>
