<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                        <li aria-current="page">Contact</li>
        </ol>
    </nav>
    <h1 id="titre-page">Écrivez-nous</h1>
    <p class="en-tete-page__intro">Une question, une réservation de groupe ou un souci de commande ? Notre équipe vous répond sous 48 h ouvrées.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="contact">
                <section class="carte" aria-labelledby="contact-formulaire">
            <p class="sur-titre">Formulaire</p>
            <h2 id="contact-formulaire">Votre message</h2>

            <form class="formulaire" method="post" enctype="multipart/form-data">
                <fieldset class="choix-objet">
                    <legend>Objet de votre message <span aria-hidden="true">*</span></legend>
                    <label><input type="radio" name="objet" value="reservation" required checked> Réservation</label>
                    <label><input type="radio" name="objet" value="groupe"> Groupe ou école</label>
                    <label><input type="radio" name="objet" value="commande"> Commande boutique</label>
                    <label><input type="radio" name="objet" value="accessibilite"> Accessibilité</label>
                    <label><input type="radio" name="objet" value="presse"> Presse</label>
                    <label><input type="radio" name="objet" value="autre"> Autre</label>
                </fieldset>

                <div class="formulaire__ligne">
                    <div class="champ">
                        <label for="contact-nom">Nom et prénom <span aria-hidden="true">*</span></label>
                        <input id="contact-nom" name="nom" type="text" placeholder="Camille Martin" autocomplete="name" required>
                    </div>
                    <div class="champ">
                        <label for="contact-email">Adresse e-mail <span aria-hidden="true">*</span></label>
                        <input id="contact-email" name="email" type="email" placeholder="camille.martin@exemple.fr" autocomplete="email" required>
                    </div>
                </div>

                <div class="formulaire__ligne">
                    <div class="champ">
                        <label for="contact-tel">Téléphone</label>
                        <input id="contact-tel" name="telephone" type="tel" placeholder="06 00 00 00 00" autocomplete="tel">
                    </div>
                    <div class="champ">
                        <label for="contact-commande">N° de commande ou de réservation</label>
                        <input id="contact-commande" name="commande" type="text" placeholder="UR-2026-0418">
                    </div>
                </div>

                <div class="champ">
                    <label for="contact-message">Votre message <span aria-hidden="true">*</span></label>
                    <textarea id="contact-message" name="message" rows="6" placeholder="Bonjour, je souhaiterais savoir si…" required></textarea>
                </div>

                <div class="champ champ--fichier">
                    <label for="contact-fichier">+ Joindre un fichier</label>
                    <input id="contact-fichier" name="fichier" type="file" accept=".pdf,.jpg,.jpeg,.png" aria-describedby="contact-fichier-aide">
                    <p class="champ__aide" id="contact-fichier-aide">PDF, JPG ou PNG · 5 Mo maximum</p>
                </div>

                <label class="interrupteur">
                    <input name="consentement" type="checkbox" role="switch" required>
                    <span>J’accepte que mes données soient utilisées pour répondre à ma demande.</span>
                </label>

                <button class="bouton-dore" type="submit">Envoyer mon message</button>
                <p class="formulaire__mentions">* Champs obligatoires</p>
            </form>
        </section>

                <aside class="contact__coordonnees">
            <section class="carte" aria-labelledby="contact-joindre">
                <p class="sur-titre">Nous joindre</p>
                <h2 id="contact-joindre">Coordonnées</h2>
                <dl>
                    <dt>Téléphone</dt>
                    <dd><a href="tel:+33400000000">04 00 00 00 00</a></dd>
                    <dt>E-mail</dt>
                    <dd><a href="mailto:bonjour@dome-uranie.fr">bonjour@dome-uranie.fr</a></dd>
                    <dt>Groupes et écoles</dt>
                    <dd><a href="mailto:groupes@dome-uranie.fr">groupes@dome-uranie.fr</a></dd>
                    <dt>Accessibilité</dt>
                    <dd><a href="mailto:accessibilite@dome-uranie.fr">accessibilite@dome-uranie.fr</a></dd>
                </dl>
            </section>

            <section class="carte" aria-labelledby="contact-horaires">
                <p class="sur-titre">Accueil téléphonique</p>
                <h2 id="contact-horaires">Quand nous appeler</h2>
                <p>Du mardi au samedi, de 10 h à 18 h.<br>Réponse aux e-mails sous 48 h ouvrées.</p>
            </section>

            <section class="carte" aria-labelledby="contact-faq">
                <p class="sur-titre">Réponses rapides</p>
                <h2 id="contact-faq">Avant de nous écrire</h2>
                <ul>
                    <li><a href="/faq#faq-modifier"><span aria-hidden="true">›</span> Comment modifier ma réservation ?</a></li>
                    <li><a href="/faq#faq-bebe"><span aria-hidden="true">›</span> Puis-je venir avec un bébé ?</a></li>
                    <li><a href="/faq#faq-retrait"><span aria-hidden="true">›</span> Où retirer ma commande ?</a></li>
                </ul>
                <a class="bouton-contour" href="/faq">Toute la FAQ <span aria-hidden="true">→</span></a>
            </section>
        </aside>
    </section>
</template>
