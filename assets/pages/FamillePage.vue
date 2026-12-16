<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { reduit } from '../composables/useSite'

const groupes = ['Une famille', 'Des grands-parents & petits-enfants', 'Un groupe d’amis', 'Une classe ou un centre de loisirs', 'Un anniversaire']
const groupe = ref('Une famille')
const menuOuvert = ref('groupe')
const basculer = (nom) => { menuOuvert.value = menuOuvert.value === nom ? null : nom }
const choisirGroupe = (valeur) => { groupe.value = valeur; menuOuvert.value = null }

const ongletGroupe = ref('Familles')
const onglets = ['Familles', 'Grands-parents', 'Classes & centres', 'Groupes d’amis', 'Anniversaires']

// Décembre 2026 : le 1er tombe un mardi
const complets = [5, 12, 20, 26]
const jourChoisi = ref(19)
const jours = Array.from({ length: 31 }, (_, i) => {
    const numero = i + 1
    const colonne = (numero) % 7
    return { numero, colonne, ligne: Math.floor(numero / 7), ferme: colonne === 0, complet: complets.includes(numero) }
})
const creneaux = ['10 h 00', '14 h 30', '16 h 30']
const creneau = ref('14 h 30')
const invites = ref(10)
const total = computed(() => `${invites.value * 19 + 19} €`)
/* Bandeaux défilants : ligne 1 vers la gauche, ligne 2 vers la droite, boucle infinie, vitesse liée au défilement */
const motifs1 = 'Missions\u00a0 ✦\u00a0 Jeux\u00a0 ✦\u00a0 Écussons\u00a0 ✦\u00a0\u00a0'
const motifs2 = 'Écussons\u00a0 ✦\u00a0 Missions\u00a0 ✦\u00a0 Jeux\u00a0 ✦\u00a0\u00a0'
const ligne1 = ref(null)
const ligne2 = ref(null)
let image = 0, avant = 0, decalage = 0, dernierY = 0
function defiler(ms) {
  const dt = avant ? Math.min(0.1, (ms - avant) / 1000) : 0
  avant = ms
  const y = window.scrollY
  if (!reduit()) decalage += dt * 30 + Math.abs(y - dernierY) * 0.6
  dernierY = y
  for (const [el, sens] of [[ligne1.value, -1], [ligne2.value, 1]]) {
    if (!el) continue
    const periode = el.offsetWidth / 8
    if (!periode) continue
    const t = decalage % periode
    el.style.translate = reduit() ? '' : `${(sens < 0 ? -t : t - periode).toFixed(2)}px 0`
  }
  image = requestAnimationFrame(defiler)
}
onMounted(() => { dernierY = window.scrollY; image = requestAnimationFrame(defiler) })
onBeforeUnmount(() => cancelAnimationFrame(image))
</script>

<template>
    <section class="fam-visites" aria-labelledby="titre-page">
        <span class="fam-arc" aria-hidden="true"></span>
        <span class="fam-arc fam-arc--droit" aria-hidden="true"></span>
        <img class="fam-visites__separateur" src="/images/ados/separateur-art-nouveau.svg" alt="" aria-hidden="true">
        <h1 id="titre-page">Famille et Groupes</h1>
        <p class="fam-visites__intro">Des visites pensées pour chaque âge, du tout-petit au presque-ado.</p>

        <div class="fam-hublot fam-hublot--petits" role="img" aria-label="Un tout-petit de 2 ans sur les genoux de sa mère, émerveillé par une lumière douce projetée au plafond"></div>
        <div class="fam-hublot fam-hublot--famille" role="img" aria-label="Une famille allongée sous le dôme, les yeux levés vers les étoiles"></div>
        <img class="fam-visites__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <div class="fam-hublot fam-hublot--central" role="img" aria-label="Enfants et parents sous la voûte étoilée du planétarium"></div>

        <a class="bouton-dore fam-visites__bouton" href="#grandir">Trouver la visite de mon enfant&nbsp; <span aria-hidden="true">↓</span></a>
        <ul class="fam-infos">
            <li>Familles · Groupes · Écoles</li>
            <li>Dès 20 mois</li>
            <li>Adultes accompagnateurs gratuits</li>
        </ul>
        <dl class="fam-infos fam-infos--droite">
            <dt>Prochaine visite famille</dt>
            <dd>Samedi · 10 h 30</dd>
            <dd>45 min · Salle du dôme</dd>
        </dl>

        <p id="grandir" class="fam-sur fam-visites__sur">01 — Une visite pour chaque âge</p>
        <h2 class="fam-visites__titre">Grandir sous les étoiles</h2>
        <ol class="fam-reglette" aria-hidden="true">
            <li>20 mois</li><li>3 ans</li><li>6 ans</li><li>9 ans</li><li>12 ans</li>
        </ol>
        <ul class="fam-ages">
            <li class="fam-age fam-age--1">
                <div class="fam-age__image" role="img" aria-label="Tout-petits allongés sous des lumières douces"></div>
                <h3>Premières étoiles</h3>
                <p class="fam-age__texte">Éveil sensoriel, lumières douces et comptines.</p>
                <p class="fam-age__meta">45 min · 6 €</p>
                <a class="fam-lien" href="/billetterie">Réserver<span class="visuellement-cache"> « Premières étoiles »</span>&nbsp; <span aria-hidden="true">→</span></a>
            </li>
            <li class="fam-age fam-age--2">
                <div class="fam-age__image" role="img" aria-label="Une petite lune animée voyage entre les planètes"></div>
                <h3>Le voyage de Petite Lune</h3>
                <p class="fam-age__texte">Un conte animé à 360° qui suit une petite lune entre les planètes.</p>
                <p class="fam-age__meta">50 min · 7 €</p>
                <a class="fam-lien" href="/billetterie">Réserver<span class="visuellement-cache"> « Le voyage de Petite Lune »</span>&nbsp; <span aria-hidden="true">→</span></a>
            </li>
            <li class="fam-age fam-age--3">
                <div class="fam-age__image" role="img" aria-label="Enfants autour d’une maquette géante du Système solaire"></div>
                <h3>Explorateurs du Système solaire</h3>
                <p class="fam-age__texte">Séance interactive : quiz, repérage et maquettes géantes.</p>
                <p class="fam-age__meta">55 min · 8 €</p>
                <a class="fam-lien" href="/billetterie">Réserver<span class="visuellement-cache"> « Explorateurs du Système solaire »</span>&nbsp; <span aria-hidden="true">→</span></a>
            </li>
            <li class="fam-age fam-age--4">
                <div class="fam-age__image" role="img" aria-label="Une enfant observe à la lunette, carte du ciel à la main"></div>
                <h3>Mission constellations</h3>
                <p class="fam-age__texte">Lire une carte du ciel, puis observer à la lunette.</p>
                <p class="fam-age__meta">60 min · 8 €</p>
                <a class="fam-lien" href="/billetterie">Réserver<span class="visuellement-cache"> « Mission constellations »</span>&nbsp; <span aria-hidden="true">→</span></a>
            </li>
        </ul>
    </section>

    <section class="fam-filtre" aria-labelledby="titre-filtre">
        <img class="fam-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <h2 id="titre-filtre" class="fam-sur fam-filtre__sur">02 — Trouver son activité</h2>
        <ul class="fam-infos fam-infos--droite fam-filtre__aide">
            <li>Complète la phrase :</li>
            <li>les sections 03 · 04 · 05</li>
            <li>s’adaptent à ta réponse</li>
        </ul>
        <img class="ado-coin fam-filtre__coin" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">
        <img class="ado-coin fam-filtre__coin fam-filtre__coin--bas" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">

        <form class="fam-phrase" action="#groupes" @submit.prevent>
            <span>Nous</span> <span>sommes</span>
            <button class="fam-choix" type="button" aria-haspopup="listbox" :aria-expanded="menuOuvert === 'groupe'" @click="basculer('groupe')"><span class="visuellement-cache">Type de groupe : </span>{{ groupe.toLowerCase() }} <span aria-hidden="true">▾</span></button>
            <span>avec</span> <span>des</span> <span>enfants</span> <span>de</span>
            <button class="fam-choix" type="button" aria-haspopup="listbox" aria-expanded="false"><span class="visuellement-cache">Âge : </span>6 – 8 ans <span aria-hidden="true">▾</span></button>
            <span>et</span> <span>nous</span> <span>cherchons</span>
            <button class="fam-choix" type="button" aria-haspopup="listbox" aria-expanded="false"><span class="visuellement-cache">Activité : </span>une séance <span aria-hidden="true">▾</span></button>
            <span>pour</span>
            <button class="fam-choix" type="button" aria-haspopup="listbox" aria-expanded="false"><span class="visuellement-cache">Quand : </span>ce week-end. <span aria-hidden="true">▾</span></button>

            <ul v-show="menuOuvert === 'groupe'" class="fam-menu" role="listbox" aria-label="Type de groupe">
                <li v-for="option in groupes" :key="option" role="option" :aria-selected="option === groupe" :class="{ 'est-choisi': option === groupe }" tabindex="0" @click="choisirGroupe(option)" @keydown.enter.prevent="choisirGroupe(option)">
                    <span aria-hidden="true">{{ option === groupe ? '✓' : '○' }}</span>{{ option }}
                </li>
            </ul>
        </form>

        <p class="fam-filtre__resultat" role="status"><span aria-hidden="true">→</span> 9 activités trouvées pour vous</p>
        <button class="fam-filtre__reset" type="button">Réinitialiser</button>
        <a class="bouton-dore fam-filtre__bouton" href="#groupes">Voir les résultats&nbsp; <span aria-hidden="true">↓</span></a>
    </section>

    <section id="groupes" class="fam-groupes" aria-labelledby="titre-groupes">
        <h2 id="titre-groupes" class="fam-sur fam-groupes__sur">03 — Par type de groupe</h2>
        <div class="fam-onglets" role="tablist" aria-label="Type de groupe">
            <button v-for="nom in onglets" :key="nom" type="button" role="tab" :aria-selected="nom === ongletGroupe" :class="['fam-onglet', { 'est-actif': nom === ongletGroupe }]" @click="ongletGroupe = nom">
                <span v-if="nom === ongletGroupe" class="fam-onglet__etoile" aria-hidden="true">✦</span>{{ nom }}
            </button>
        </div>
        <p class="fam-groupes__etiquette">Ton filtre</p>
        <img class="fam-groupes__embleme" src="/images/ornements/embleme-pirate.svg" alt="" aria-hidden="true">

        <div class="fam-groupes__image" role="img" aria-label="Une famille installée sous le dôme pendant une séance"></div>
        <img class="ado-coin fam-groupes__coin" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">
        <img class="ado-coin fam-groupes__coin fam-groupes__coin--droite" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">
        <h3 class="fam-carte__titre">La carte des familles</h3>
        <p class="fam-carte__prix-titre">Prix par personne</p>
        <dl class="fam-carte">
            <div class="fam-carte__ligne"><dt>Séance famille</dt><dd class="fam-carte__prix">7 €</dd><dd class="fam-carte__detail">Dès 3 ans · 50 min sous le dôme</dd></div>
            <div class="fam-carte__ligne"><dt>Atelier fusée à eau</dt><dd class="fam-carte__prix">14 €</dd><dd class="fam-carte__detail">6 – 12 ans · 2 h, parents compris</dd></div>
            <div class="fam-carte__ligne"><dt>Chasse aux étoiles</dt><dd class="fam-carte__prix">5 €</dd><dd class="fam-carte__detail">Jeu de piste dans l’observatoire · 5 – 10 ans</dd></div>
            <div class="fam-carte__ligne"><dt>Goûter des planètes</dt><dd class="fam-carte__prix">4 €</dd><dd class="fam-carte__detail">Après la séance, sur réservation</dd></div>
        </dl>
        <a class="bouton-dore fam-groupes__bouton" href="/billetterie">Réserver pour ma famille</a>
    </section>

    <section class="fam-ateliers" aria-labelledby="titre-ateliers">
        <div class="ado-voile ado-voile--bleu fam-ateliers__voile" aria-hidden="true"></div>
        <img class="fam-ateliers__rose" src="/images/famille/rose.svg" alt="" aria-hidden="true">
        <img class="fam-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="fam-sur fam-ateliers__sur">04 — Multi-âges &amp; ateliers</p>
        <h2 id="titre-ateliers" class="fam-ateliers__titre">Petits et grands,<br>mêmes étoiles</h2>
        <p class="fam-ateliers__intro">Nos ateliers se vivent à deux : l’enfant et l’adulte qui l’accompagne ont chacun un rôle. Voici comment ça marche.</p>
        <img class="fam-ateliers__separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">

        <h3 class="fam-sur fam-ateliers__principe">Le principe en un coup d’œil</h3>
        <img class="fam-venn" src="/images/famille/venn.svg" alt="" aria-hidden="true">
        <div class="fam-venn__bloc fam-venn__bloc--adulte"><p class="fam-venn__titre">L’adulte</p><p>guide, explique,<br>approfondit</p></div>
        <div class="fam-venn__bloc fam-venn__bloc--atelier"><p class="fam-venn__etoile" aria-hidden="true">✦</p><p class="fam-venn__titre">L’atelier</p><p>on crée<br>ensemble</p></div>
        <div class="fam-venn__bloc fam-venn__bloc--enfant"><p class="fam-venn__titre">L’enfant</p><p>manipule, joue,<br>imagine</p></div>
        <p class="fam-venn__legende">Parent · grand-parent</p>
        <p class="fam-venn__legende fam-venn__legende--enfant">3 – 12 ans</p>

        <h3 class="fam-sur fam-ateliers__comment">Comment ça marche ?</h3>
        <ol class="fam-etapes">
            <li><span aria-hidden="true">1</span>Choisissez un atelier adapté à l’âge de l’enfant, de 3 à 12 ans.</li>
            <li><span aria-hidden="true">2</span>Sur place, l’animateur donne à chacun son rôle : l’enfant fabrique, l’adulte guide.</li>
            <li><span aria-hidden="true">3</span>Vous repartez avec votre création commune… et un écusson pour l’enfant.</li>
        </ol>

        <h3 class="fam-sur fam-ateliers__qui">Les 4 ateliers · qui fait quoi ?</h3>
        <table class="fam-table">
            <thead><tr><th scope="col">Atelier</th><th scope="col">L’enfant…</th><th scope="col">L’adulte…</th></tr></thead>
            <tbody>
                <tr><th scope="row">Fusée à eau<small>6 – 12 ans · 2 h · 14 €</small></th><td>décore et assemble sa fusée, puis la lance.</td><td>explique la poussée et sécurise le lancement.</td></tr>
                <tr><th scope="row">Carnet du ciel<small>3 – 8 ans · 1 h 30 · 9 €</small></th><td>colle les étoiles et dessine les constellations.</td><td>raconte la légende de chaque constellation.</td></tr>
                <tr><th scope="row">Cadran solaire<small>6 – 12 ans · 1 h 30 · 9 €</small></th><td>découpe et oriente son cadran au soleil.</td><td>aide aux mesures et apprend à lire l’heure.</td></tr>
                <tr><th scope="row">Ciel des aïeux<small>Dès 5 ans · 1 h · 9 €</small></th><td>repère Saturne et la Lune à la lunette.</td><td>partage ses souvenirs du ciel et guide l’œil.</td></tr>
            </tbody>
        </table>
        <a class="bouton-dore fam-ateliers__bouton" href="/billetterie">Réserver un atelier</a>
        <a class="fam-lien fam-ateliers__dates" href="/calendrier">Voir toutes les dates&nbsp; <span aria-hidden="true">→</span></a>
        <p class="fam-ateliers__note">Un adulte pour 4 enfants maximum · matériel fourni · tablier et carnet offerts.</p>
    </section>

    <section class="fam-anniv" aria-labelledby="titre-anniv">
        <img class="ado-bordure fam-bordure" src="/images/ados/bordure-art-nouveau.svg" alt="" aria-hidden="true">
        <img class="ado-bordure ado-bordure--droite fam-bordure" src="/images/ados/bordure-art-nouveau.svg" alt="" aria-hidden="true">
        <p class="fam-sur fam-anniv__sur">05 — Anniversaires</p>
        <h2 id="titre-anniv" class="fam-anniv__titre">Une fête sous les étoiles</h2>
        <div class="fam-formule">
            <p class="fam-formule__prix">15 €<span>/ enfant</span></p>
            <h3>Petite comète · 4 – 6 ans</h3>
            <p class="fam-formule__texte">Conte sous le dôme, chasse aux étoiles et goûter cosmique.</p>
        </div>
        <div class="fam-formule fam-formule--galaxie">
            <p class="fam-formule__prix">19 €<span>/ enfant</span></p>
            <h3>Grande galaxie · 7 – 12 ans</h3>
            <p class="fam-formule__texte">Séance au choix, atelier fusée à eau et goûter cosmique.</p>
        </div>
        <p class="fam-anniv__options">2 h 30 · jusqu’à 12 enfants · options : gâteau planète, photo souvenir</p>

        <img class="fam-anniv__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <div class="fam-invitation" aria-label="Aperçu du carton d’invitation" role="img">
            <span class="fam-invitation__cercle"></span>
            <img class="ado-coin fam-invitation__coin" src="/images/ados/coin-art-nouveau.svg" alt="">
            <img class="ado-coin fam-invitation__coin fam-invitation__coin--tr" src="/images/ados/coin-art-nouveau.svg" alt="">
            <img class="ado-coin fam-invitation__coin fam-invitation__coin--bl" src="/images/ados/coin-art-nouveau.svg" alt="">
            <img class="ado-coin fam-invitation__coin fam-invitation__coin--br" src="/images/ados/coin-art-nouveau.svg" alt="">
            <p class="fam-invitation__etoile">✦</p>
            <p class="fam-invitation__invite">Tu es invité·e</p>
            <p class="fam-invitation__de">à l’anniversaire de</p>
            <p class="fam-invitation__prenom">Léo</p>
            <p class="fam-invitation__age">7 ans</p>
            <p class="fam-invitation__quand">Samedi 19 décembre · 14 h 30</p>
            <p class="fam-invitation__ou">Sous le dôme Uranie</p>
            <p class="fam-invitation__formule">Formule Grande Galaxie</p>
            <p class="fam-invitation__reponse">Réponse souhaitée avant le 12 décembre</p>
            <img class="fam-invitation__sceau" src="/images/famille/sceau.svg" alt="">
            <img class="fam-invitation__embleme" src="/images/ornements/embleme-pirate.svg" alt="">
        </div>

        <form class="fam-resa" method="post" action="/billetterie" @submit.prevent>
            <p class="fam-sur fam-resa__sur" id="titre-date">Choisis la date</p>
            <div class="fam-resa__mois">
                <button type="button" aria-label="Mois précédent">‹</button>
                <p>Décembre 2026</p>
                <button type="button" aria-label="Mois suivant">›</button>
            </div>
            <table class="fam-cal" aria-labelledby="titre-date">
                <thead><tr><th v-for="(j, i) in ['L', 'M', 'M', 'J', 'V', 'S', 'D']" :key="i" scope="col" :abbr="['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][i]">{{ j }}</th></tr></thead>
            </table>
            <ul class="fam-cal__jours">
                <li v-for="jour in jours" :key="jour.numero" :style="{ '--col': jour.colonne, '--ligne': jour.ligne }">
                    <button type="button" :class="{ 'est-ferme': jour.ferme, 'est-complet': jour.complet, 'est-choisi': jour.numero === jourChoisi }" :disabled="jour.ferme || jour.complet" :aria-pressed="jour.numero === jourChoisi" @click="jourChoisi = jour.numero">
                        {{ jour.numero }}<span class="visuellement-cache"> décembre{{ jour.complet ? ', complet' : '' }}{{ jour.ferme ? ', fermé' : '' }}</span>
                    </button>
                </li>
            </ul>
            <p class="fam-cal__legende"><span aria-hidden="true">■</span> libre&nbsp;&nbsp; <span aria-hidden="true">■</span> choisi&nbsp;&nbsp; — complet</p>

            <p class="fam-sur fam-resa__creneau" id="titre-creneau">Créneau</p>
            <div class="fam-creneaux" role="group" aria-labelledby="titre-creneau">
                <button v-for="c in creneaux" :key="c" type="button" :aria-pressed="c === creneau" @click="creneau = c"><span aria-hidden="true">{{ c === creneau ? '✓' : '+' }}</span> {{ c }}</button>
            </div>
            <div class="champ fam-resa__champ">
                <label for="anniv-prenom">Prénom de l’enfant fêté</label>
                <input id="anniv-prenom" name="prenom" type="text" value="Léo" autocomplete="off">
            </div>
            <div class="champ fam-resa__champ fam-resa__champ--invites">
                <label for="anniv-invites">Nombre d’invités</label>
                <select id="anniv-invites" v-model.number="invites" name="invites">
                    <option v-for="n in 12" :key="n" :value="n">{{ n }} {{ n > 1 ? 'enfants' : 'enfant' }}</option>
                </select>
            </div>
            <p class="fam-resa__total-libelle">Total estimé</p>
            <p class="fam-resa__total"><output for="anniv-invites">{{ total }}</output></p>
            <button class="bouton-dore fam-resa__bouton" type="submit">Réserver l’anniversaire</button>
            <p class="fam-resa__note">Acompte de 30 %, solde le jour J.</p>
        </form>
    </section>

    <section class="fam-souvenirs" aria-labelledby="titre-souvenirs">
        <div class="ado-voile ado-voile--violet fam-souvenirs__voile" aria-hidden="true"></div>
        <p class="fam-souvenirs__geant" aria-hidden="true">Souvenirs</p>
        <img class="fam-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <h2 id="titre-souvenirs" class="fam-souvenirs__titre">06 — Ils ont levé les yeux ensemble</h2>
        <img class="fam-souvenirs__separateur" src="/images/ados/separateur-art-nouveau.svg" alt="" aria-hidden="true">
        <ul class="fam-photos">
            <li class="fam-photo fam-photo--1"><div role="img" aria-label="Une famille sous la coupole"></div><p>01 / En famille</p></li>
            <li class="fam-photo fam-photo--2"><div role="img" aria-label="Éclats de rire au goûter cosmique"></div><p>02 / Au goûter</p></li>
            <li class="fam-photo fam-photo--3"><div role="img" aria-label="Un atelier entre générations"></div><p>03 / En atelier</p></li>
            <li class="fam-photo fam-photo--4"><div role="img" aria-label="Une classe émerveillée sous le dôme"></div><p>04 / Avec l’école</p></li>
            <li class="fam-photo fam-photo--5"><div role="img" aria-label="Un anniversaire sous le dôme"></div><p>05 / Anniversaire</p></li>
            <li class="fam-photo fam-photo--6"><div role="img" aria-label="Observation au crépuscule depuis l’observatoire"></div><p>06 / À l’observatoire</p></li>
        </ul>
        <blockquote class="fam-souvenirs__citation"><p>« On est venus pour les enfants, on est restés pour nous. »</p></blockquote>
        <p class="fam-souvenirs__source">Témoignage à remplacer</p>
        <a class="bouton-contour fam-souvenirs__partager" href="#">Partager mes photos&nbsp; #DomeUranie</a>
    </section>

    <section class="fam-passerelle" aria-labelledby="titre-passerelle">
        <p ref="ligne1" class="fam-defile fam-defile--contour" aria-hidden="true">{{ motifs1.repeat(8) }}</p>
        <p ref="ligne2" class="fam-defile" aria-hidden="true">{{ motifs2.repeat(8) }}</p>
        <img class="ado-bordure fam-bordure fam-bordure--passerelle" src="/images/ados/bordure-art-nouveau.svg" alt="" aria-hidden="true">
        <img class="ado-bordure ado-bordure--droite fam-bordure fam-bordure--passerelle" src="/images/ados/bordure-art-nouveau.svg" alt="" aria-hidden="true">
        <h2 id="titre-passerelle" class="fam-sur fam-passerelle__sur">07 — Passerelle</h2>
        <img class="fam-passerelle__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <div class="fam-nuage">
            <img class="fam-nuage__contour" src="/images/famille/nuage.svg" alt="" aria-hidden="true">
            <img class="fam-nuage__mascotte" src="/images/mascottes/pirate.webp" alt="" aria-hidden="true">
            <p class="fam-nuage__sur">Espace enfants · 3 – 12 ans</p>
            <p class="fam-nuage__titre">Explorateurs</p>
            <p class="fam-nuage__texte">La visite continue à la maison : missions, jeux et écussons.</p>
            <a class="fam-nuage__lien" href="/enfants">Découvrir&nbsp; <span aria-hidden="true">↗</span></a>
        </div>
        <img class="ado-coin fam-passerelle__coin" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">
        <img class="ado-coin fam-passerelle__coin fam-passerelle__coin--bas" src="/images/ados/coin-art-nouveau.svg" alt="" aria-hidden="true">
        <a class="bouton-dore fam-passerelle__bouton" href="/enfants">Entrer dans l’espace Explorateurs&nbsp; <span aria-hidden="true">→</span></a>
    </section>
</template>
