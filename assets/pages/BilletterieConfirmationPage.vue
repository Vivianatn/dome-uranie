<template>
    <section class="conf" aria-labelledby="titre-page">
        <img class="conf__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <img class="conf__pirate" src="/images/mascottes/pirate.webp" alt="" aria-hidden="true">
        <img class="conf__uranie" src="/images/mascottes/uranie.webp" alt="" aria-hidden="true">

        <h1 id="titre-page" class="conf__titre">Bon voyage, moussaillon !</h1>
        <p class="conf__intro">Tes e-billets t’attendent dans ta boîte mail (lea.martin@exemple.fr). Commande n° URA-2026-04819.</p>

        <ol class="conf__etapes" aria-label="Étapes de la réservation">
            <li><span class="conf__pastille" aria-hidden="true">✓</span> Choisir <span class="visuellement-cache">(terminé)</span></li>
            <li><span class="conf__pastille" aria-hidden="true">✓</span> Date &amp; horaire <span class="visuellement-cache">(terminé)</span></li>
            <li><span class="conf__pastille" aria-hidden="true">✓</span> Billets <span class="visuellement-cache">(terminé)</span></li>
            <li><span class="conf__pastille" aria-hidden="true">✓</span> Coordonnées &amp; paiement <span class="visuellement-cache">(terminé)</span></li>
        </ol>

        <article class="conf-billet" aria-labelledby="titre-e-billet">
            <h2 id="titre-e-billet" class="conf-billet__sur">E-billet · Dôme Uranie</h2>
            <h3 class="conf-billet__activite conf-billet__activite--1">Le grand plongeon</h3>
            <p class="conf-billet__meta conf-billet__meta--1">Sam. 19 déc. · 15 h 00 · Salle du dôme</p>
            <p class="conf-billet__detail conf-billet__detail--1">2 plein tarif · 1 jeune · 1 enfant</p>
            <h3 class="conf-billet__activite conf-billet__activite--2">Atelier fusée à eau</h3>
            <p class="conf-billet__meta conf-billet__meta--2">Sam. 19 déc. · 14 h 00 · Atelier B</p>
            <p class="conf-billet__detail conf-billet__detail--2">1 adulte · 1 enfant</p>
            <p class="conf-billet__note">Présente ce QR code à l’accueil, sur ton téléphone ou imprimé.</p>

            <img class="conf-billet__decoupe" src="/images/billetterie/decoupe.svg" alt="" aria-hidden="true">
            <div class="conf-billet__qr" role="img" aria-label="QR code de la commande URA-2026-04819"></div>
            <p class="conf-billet__total">Total payé <strong>65 €</strong></p>
            <img class="conf-billet__embleme" src="/images/billetterie/embleme-pirate-nuit.svg" alt="" aria-hidden="true">
        </article>

        <div class="conf__actions">
            <a class="bouton-dore" href="#" download>Télécharger mes billets (PDF)&nbsp; <span aria-hidden="true">↓</span></a>
            <a class="bouton-contour" href="#" download>Ajouter à mon agenda (.ics)</a>
            <a class="bouton-contour" href="/mon-compte">Mon espace utilisateur&nbsp; <span aria-hidden="true">→</span></a>
        </div>

        <ul class="conf__liens" aria-label="Préparer ma visite">
            <li><a href="/infos-pratiques">Accès &amp; transports&nbsp; <span aria-hidden="true">→</span></a></li>
            <li><a href="#" download>Livret enfant (PDF)&nbsp; <span aria-hidden="true">↓</span></a></li>
            <li><a href="/accessibilite">Infos &amp; accessibilité&nbsp; <span aria-hidden="true">→</span></a></li>
        </ul>

        <a class="conf__retour" href="/billetterie"><span aria-hidden="true">←</span>&nbsp; Retour à la billetterie</a>
    </section>
</template>
