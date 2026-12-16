<script setup>
import { ref } from 'vue'
import { animationsReduites } from '../composables/useSite'
import { TAILLES, reglages, reinitialiserReglages } from '../stores/accessibilite'
import { annoncer } from '../stores/panier'

/* Les réglages s'appliquent et se mémorisent en direct ; le bouton confirme simplement l'enregistrement */
const enregistre = ref(false)
function enregistrer() {
  enregistre.value = true
  annoncer('Vos réglages sont enregistrés sur cet appareil.')
  setTimeout(() => { enregistre.value = false }, 2500)
}
function reinitialiser() {
  reinitialiserReglages()
  annoncer('Réglages d’accessibilité réinitialisés.')
}
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><RouterLink to="/">Accueil</RouterLink></li>
                        <li aria-current="page">Accessibilité</li>
        </ol>
    </nav>
    <h1 id="titre-page">ACCESSIBILITÉ</h1>
    <p class="en-tete-page__intro">Adaptez l’affichage du site à vos besoins et découvrez comment nous accueillons chacun et chacune au dôme.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="reglages">
        <section class="carte" aria-labelledby="reglages-titre">
            <p class="sur-titre">Réglages du site</p>
            <h2 id="reglages-titre">Adapter l’affichage</h2>

            <form class="formulaire" method="post" @submit.prevent="enregistrer" @reset.prevent="reinitialiser">
                <fieldset class="tailles-texte filtres">
                    <legend>Taille du texte</legend>
                    <label v-for="t in TAILLES" :key="t.valeur"><input v-model.number="reglages.taille" type="radio" name="taille" :value="t.valeur"> {{ t.libelle }}<span class="visuellement-cache"> ({{ t.nom.toLowerCase() }})</span></label>
                </fieldset>

                <label class="interrupteur">
                    <input v-model="reglages.contraste" name="contraste" type="checkbox" role="switch" aria-describedby="aide-contraste">
                    <span><strong>Contraste élevé</strong><span class="interrupteur__aide" id="aide-contraste">Textes et contours renforcés, fonds plus sombres.</span></span>
                </label>

                <label class="interrupteur">
                    <input name="animations" type="checkbox" role="switch" aria-describedby="aide-animations" v-model="animationsReduites">
                    <span><strong>Réduire les animations</strong><span class="interrupteur__aide" id="aide-animations">Coupe le parallaxe, les étoiles filantes et les fondus.</span></span>
                </label>

                <label class="interrupteur">
                    <input v-model="reglages.police" name="dyslexie" type="checkbox" role="switch" aria-describedby="aide-dyslexie">
                    <span><strong>Police adaptée à la dyslexie</strong><span class="interrupteur__aide" id="aide-dyslexie">Lettres plus distinctes et espacement plus large.</span></span>
                </label>

                <label class="interrupteur">
                    <input v-model="reglages.interlignage" name="interlignage" type="checkbox" role="switch" aria-describedby="aide-interlignage">
                    <span><strong>Interlignage augmenté</strong><span class="interrupteur__aide" id="aide-interlignage">Plus d’espace entre les lignes de texte.</span></span>
                </label>

                <label class="interrupteur">
                    <input v-model="reglages.liens" name="liens" type="checkbox" role="switch" aria-describedby="aide-liens">
                    <span><strong>Souligner tous les liens</strong><span class="interrupteur__aide" id="aide-liens">Repérez les liens sans vous fier à la couleur.</span></span>
                </label>

                <div class="formulaire__actions">
                    <button class="bouton-dore" type="submit">{{ enregistre ? 'Réglages enregistrés ✓' : 'Enregistrer mes réglages' }}</button>
                    <button class="lien-or" type="reset">Réinitialiser</button>
                </div>
                <p class="reglages__note">
                    Les changements s’appliquent tout de suite à tout le site et sont mémorisés sur cet appareil. Cette page s’ouvre depuis l’icône accessibilité de la barre de navigation.
                </p>
            </form>
        </section>

        <aside class="carte apercu" aria-labelledby="apercu-titre">
            <p class="sur-titre">Aperçu des changements en direct</p>
            <h2 id="apercu-titre">Le ciel de décembre</h2>
            <p class="apercu__texte">Les nuits les plus longues de l’année : planètes brillantes, pluie des Géminides et Orion qui se lève.</p>
            <a class="bouton-dore" href="#">Réserver une séance</a>
            <p class="reglages__note">Le texte de cet aperçu change selon vos réglages.</p>
        </aside>
    </section>

        <section class="aides" aria-labelledby="aides-titre">
        <p class="sur-titre"><span aria-hidden="true">✦</span> Sur place</p>
        <h2 id="aides-titre">Ce que nous proposons au dôme</h2>
        <ul class="aides__liste">
            <li>
                <span class="aides__icone" aria-hidden="true">◐</span>
                <h3>Séances sensorielles douces</h3>
                <p>Lumière tamisée, son réduit, sorties libres.</p>
            </li>
            <li>
                <span class="aides__icone" aria-hidden="true">☉</span>
                <h3>Audiodescription</h3>
                <p>Casques de narration sur toutes les séances.</p>
            </li>
            <li>
                <span class="aides__icone" aria-hidden="true">◈</span>
                <h3>Langue des signes</h3>
                <p>Interprète LSF sur demande, 3 semaines avant.</p>
            </li>
            <li>
                <span class="aides__icone" aria-hidden="true">◎</span>
                <h3>Boucle magnétique</h3>
                <p>En salle et à l’accueil, pour les appareils auditifs.</p>
            </li>
            <li>
                <span class="aides__icone" aria-hidden="true">⬚</span>
                <h3>Accès fauteuil</h3>
                <p>6 places réservées sous le dôme, ascenseur.</p>
            </li>
            <li>
                <span class="aides__icone" aria-hidden="true">✎</span>
                <h3>Documents FALC</h3>
                <p>Programmes en Facile à lire et à comprendre.</p>
            </li>
        </ul>
        <a class="bouton-contour" href="#">Accessibilité physique du bâtiment <span aria-hidden="true">→</span></a>
    </section>

        <section class="carte declaration" id="declaration" aria-labelledby="declaration-titre">
        <p class="sur-titre">Déclaration d’accessibilité</p>
        <h2 id="declaration-titre">État de conformité du site</h2>
        <p class="statut statut--simple">Partiellement conforme au RGAA 4.1 · audit à réaliser</p>
        <p>
            Le Dôme Uranie s’engage à rendre son site accessible. Cette déclaration sera complétée après l’audit :
            taux de conformité, contenus non accessibles et dérogations éventuelles.
        </p>
        <p>
            Vous rencontrez un problème ? Écrivez à notre référente accessibilité :
            <a href="mailto:accessibilite@dome-uranie.fr">accessibilite@dome-uranie.fr</a>.
            Sans réponse satisfaisante, vous pouvez saisir le Défenseur des droits.
        </p>
        <a class="bouton-dore" href="/contact">Signaler un problème d’accessibilité</a>
    </section>
</template>
