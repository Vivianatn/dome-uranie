<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { reduit } from '../composables/useSite'
import { locale, traduireMessage } from '../composables/useLangue'

/* ---------- Compte à rebours en direct (bascule 300 ms) ---------- */
const HORAIRES_SEANCES = [[10, 30], [14, 0], [16, 30], [20, 30]]
const cible = ref('evenement')
// heure de la maquette au pré-rendu (02 j 09 h 42 min 17 s), heure réelle dès le montage
const maintenant = ref(new Date(2026, 11, 11, 10, 17, 43).getTime())

// Phénomènes de la page (section « Phénomènes célestes ») : le compte à rebours vise le prochain à venir
const PHENOMENES = [
  { titre: 'Les Géminides', date: new Date(2026, 11, 13, 20, 0), texte: 'Nuit du dimanche 13 au lundi 14 décembre 2026 · Nuit des Géminides au dôme dès 20 h', bouton: 'Réserver la Nuit des Géminides' },
  { titre: 'Solstice d’hiver', date: new Date(2026, 11, 21, 17, 0), texte: 'Lundi 21 décembre 2026 · La nuit la plus longue de l’année, séance spéciale à 17 h', bouton: 'Réserver la séance du solstice' },
  { titre: 'Les Quadrantides', date: new Date(2027, 0, 3, 21, 0), texte: 'Nuit du dimanche 3 au lundi 4 janvier 2027 · Observation depuis la terrasse dès 21 h', bouton: 'Réserver la nuit des Quadrantides' },
  { titre: 'Éclipse partielle de Soleil', date: new Date(2027, 7, 2, 10, 0), texte: 'Lundi 2 août 2027 · Lunettes et télescopes filtrés sur la terrasse', bouton: 'Réserver l’observation de l’éclipse' },
  { titre: 'Les Perséides', date: new Date(2027, 7, 12, 21, 0), texte: 'Nuit du jeudi 12 au vendredi 13 août 2027 · Nuit des étoiles au dôme dès 21 h', bouton: 'Réserver la Nuit des Perséides' },
]
const phenomene = computed(() => PHENOMENES.find((x) => x.date.getTime() > maintenant.value) ?? PHENOMENES[PHENOMENES.length - 1])
function prochaineSeance(t) {
  const d = new Date(t)
  for (let j = 0; j < 2; j++) {
    for (const [h, m] of HORAIRES_SEANCES) {
      const c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + j, h, m, 0)
      if (c.getTime() > t) return c
    }
  }
  return new Date(t + 86400000)
}
const dateCible = computed(() => (cible.value === 'evenement' ? phenomene.value.date : prochaineSeance(maintenant.value)))
const deux = (n) => String(n).padStart(2, '0')
const restant = computed(() => {
  const s = Math.max(0, Math.floor((dateCible.value.getTime() - maintenant.value) / 1000))
  return { jours: deux(Math.floor(s / 86400)), heures: deux(Math.floor(s / 3600) % 24), minutes: deux(Math.floor(s / 60) % 60), secondes: deux(s % 60) }
})
const seanceTexte = computed(() => {
  const c = prochaineSeance(maintenant.value)
  const date = c.toLocaleDateString(locale.value, { weekday: 'long', day: 'numeric', month: 'long' })
  const heure = locale.value === 'fr'
    ? `${c.getHours()} h ${deux(c.getMinutes())}`
    : c.toLocaleTimeString(locale.value, { hour: 'numeric', minute: '2-digit' })
  return traduireMessage('¤ à ¤ · Séance sous le dôme', date, heure)
})

/* ---------- Carrousel souvenirs : toutes les 5 s, pause au survol / focus ---------- */
const souvenirs = [
  { date: 'Août 2025', titre: 'Nuit des étoiles', texte: '1 200 visiteurs allongés sur la pelouse pour les Perséides.', image: 'Public allongé sur l’herbe, ciel d’été plein d’étoiles filantes, dôme illuminé au fond' },
  { date: 'Mars 2025', titre: 'Éclipse de Lune', texte: 'Télescopes ouverts sur la terrasse jusqu’au petit matin.', image: 'Télescopes sur la terrasse, Lune rouge sombre au-dessus des montagnes' },
  { date: 'Décembre 2024', titre: 'Nuit des Géminides', texte: 'Une nuit d’observation partagée sous un ciel d’hiver très pur.', image: 'Silhouettes face au ciel d’hiver, traînées lumineuses des Géminides' },
  { date: 'Octobre 2024', titre: 'Ciné-dôme anniversaire', texte: 'Le dôme fête ses dix ans avec un film projeté sur toute la voûte.', image: 'Salle du dôme pleine, film projeté sur la voûte, visages éclairés' },
]
const courant = ref(0)
const enPause = ref(false)
const indice = (i) => (i + souvenirs.length) % souvenirs.length
const allerA = (i) => { courant.value = indice(i) }

let minuteurHorloge = 0, minuteurCarrousel = 0
onMounted(() => {
  maintenant.value = Date.now()
  minuteurHorloge = setInterval(() => { maintenant.value = Date.now() }, 1000)
  minuteurCarrousel = setInterval(() => { if (!enPause.value && !reduit()) allerA(courant.value + 1) }, 5000)
})
onBeforeUnmount(() => { clearInterval(minuteurHorloge); clearInterval(minuteurCarrousel) })
</script>

<template>
<section class="cal-entete" aria-labelledby="titre-page">
        <img class="cal-entete__arche" src="/images/ornements/arche.svg" alt="" aria-hidden="true">
        <nav class="fil-ariane visuellement-cache" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li aria-current="page">Calendrier et événements</li>
            </ol>
        </nav>

        <ul class="cal-entete__reperes">
            <li><span aria-hidden="true">☾</span> En décembre <strong>38 rendez-vous sous le dôme</strong></li>
            <li><span aria-hidden="true">✦</span> Prochain événement <strong>Les Géminides · dans 2 jours</strong></li>
        </ul>

        <h1 id="titre-page">Calendrier &amp; événements</h1>
        <p class="cal-entete__intro">Séances, ateliers, soirées et phénomènes célestes : trouvez le bon rendez-vous, vérifiez les places et ajoutez-le à votre agenda.</p>

        <nav class="cal-raccourcis" aria-label="Raccourcis de la page">
            <ul>
                <li><a href="#calendrier"><span aria-hidden="true">☾</span> Calendrier</a></li>
                <li><a href="#phenomenes"><span aria-hidden="true">✦</span> Phénomènes</a></li>
                <li><a href="#rendez-vous-reguliers"><span aria-hidden="true">↻</span> Rendez-vous réguliers</a></li>
                <li><a href="#compte-a-rebours"><span aria-hidden="true">⏱</span> Compte à rebours</a></li>
                <li><a href="#souvenirs"><span aria-hidden="true">❀</span> Souvenirs</a></li>
            </ul>
        </nav>
    </section>

        <section class="cal-filtres" aria-labelledby="titre-filtres">
        <form class="cal-filtres__panneau" method="get">
            <div class="cal-filtres__titre">
                <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp; Affiner le calendrier</p>
                <h2 id="titre-filtres">Trouvez le rendez-vous qui vous ressemble</h2>
            </div>

            <div class="filtres cal-filtres__ligne" role="radiogroup" aria-labelledby="filtre-age">
                <p id="filtre-age">Âge</p>
                <label><input type="radio" name="age" value="tous" checked> Tous les âges</label>
                <label><input type="radio" name="age" value="3-6"> 3 – 6 ans</label>
                <label><input type="radio" name="age" value="7-11"> 7 – 11 ans</label>
                <label><input type="radio" name="age" value="12-17"> 12 – 17 ans</label>
                <label><input type="radio" name="age" value="adultes"> Adultes</label>
            </div>
            <div class="filtres cal-filtres__ligne" role="group" aria-labelledby="filtre-type">
                <p id="filtre-type">Type</p>
                <label><input type="checkbox" name="type[]" value="seance" checked> Séance sous le dôme</label>
                <label><input type="checkbox" name="type[]" value="atelier" checked> Atelier</label>
                <label><input type="checkbox" name="type[]" value="evenement" checked> Événement</label>
                <label><input type="checkbox" name="type[]" value="soiree"> Soirée</label>
            </div>
            <div class="filtres cal-filtres__ligne" role="group" aria-labelledby="filtre-dispo">
                <p id="filtre-dispo">Disponibilité</p>
                <label><input type="checkbox" name="dispo[]" value="disponibles" checked> Places disponibles</label>
                <label><input type="checkbox" name="dispo[]" value="dernieres"> Dernières places</label>
                <label><input type="checkbox" name="dispo[]" value="completes"> Afficher les séances complètes</label>
            </div>
            <div class="filtres cal-filtres__ligne" role="radiogroup" aria-labelledby="filtre-quand">
                <p id="filtre-quand">Quand</p>
                <label><input type="radio" name="quand" value="semaine"> Cette semaine</label>
                <label><input type="radio" name="quand" value="mois" checked> Ce mois-ci</label>
                <label><input type="radio" name="quand" value="vacances"> Vacances scolaires</label>
                <label><input type="radio" name="quand" value="week-ends"> Week-ends</label>
            </div>

            <div class="cal-filtres__resultat">
                <p role="status">24 rendez-vous correspondent à vos critères</p>
                <button type="reset">Réinitialiser les filtres</button>
            </div>
        </form>
    </section>

        <section id="calendrier" class="cal-mois" aria-labelledby="titre-mois">
        <div class="cal-voile" aria-hidden="true"></div>
        <img class="cal-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">

        <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp; Le mois en un coup d’œil</p>
        <h2 id="titre-mois">Décembre 2026</h2>

        <div class="cal-mois__navigation">
            <button type="button" aria-label="Mois précédent">‹</button>
            <button type="button" aria-label="Mois suivant">›</button>
        </div>

        <div class="filtres cal-mois__vues" role="group" aria-label="Affichage">
            <button type="button" aria-pressed="true">Mois</button>
            <button type="button" aria-pressed="false">Semaine</button>
            <button type="button" aria-pressed="false">Liste</button>
        </div>

        <ul class="cal-legende" aria-label="Légende">
            <li class="type--seance">Séance</li>
            <li class="type--atelier">Atelier</li>
            <li class="type--evenement">Événement</li>
            <li class="type--soiree">Soirée</li>
            <li class="type--phenomene"><span aria-hidden="true">✦</span> Phénomène céleste</li>
        </ul>

                                                
        <table class="cal-grille" data-cascade="20" data-cascade-cibles="tbody td">
            <caption class="visuellement-cache">Rendez-vous de décembre 2026</caption>
            <thead>
                <tr>
                    <th scope="col"><abbr title="Lundi">Lun.</abbr></th>
                    <th scope="col"><abbr title="Mardi">Mar.</abbr></th>
                    <th scope="col"><abbr title="Mercredi">Mer.</abbr></th>
                    <th scope="col"><abbr title="Jeudi">Jeu.</abbr></th>
                    <th scope="col"><abbr title="Vendredi">Ven.</abbr></th>
                    <th scope="col"><abbr title="Samedi">Sam.</abbr></th>
                    <th scope="col"><abbr title="Dimanche">Dim.</abbr></th>
                </tr>
            </thead>
            <tbody>
                                                                
                                    <tr>
                                                                                    <td class="jour jour--hors-mois" aria-hidden="true"><span class="jour__numero">30</span></td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        1<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        2<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        3<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">15 h · Le grand plongeon</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        4<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        5<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--atelier">14 h · Fusée à eau</li>
                                                                                            <li class="pastille-jour type--seance">16 h · La Lune de près</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        6<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">11 h · Petite Ourse</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                        </tr>
                                    <tr>
                                                                                    <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        7<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        8<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        9<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">10 h 30 · Petite Ourse</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        10<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour jour--aujourdhui" aria-current="date">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        11<span class="visuellement-cache"> décembre</span>
                                    </button>
                                    <span class="jour__badge">Aujourd’hui</span>                                                                                                                                                    <ul>
                                                                                            <li class="pastille-jour type--soiree">21 h · Ciel du vendredi</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        12<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--atelier">14 h · Cadran solaire</li>
                                                                                            <li class="pastille-jour type--seance">15 h · Le grand plongeon</li>
                                                                                    </ul>
                                                                        <span class="jour__plus">+ 1 autre</span>                                </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        13<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                    <span class="jour__phenomene"><span aria-hidden="true">✦</span> Géminides</span>
                                                                                                                <ul>
                                                                                            <li class="pastille-jour type--evenement">20 h · Nuit des Géminides</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                        </tr>
                                    <tr>
                                                                                    <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        14<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        15<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        16<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">10 h 30 · Petite Ourse</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        17<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        18<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--soiree">21 h · Jazz sous la voûte</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour jour--choisi">
                                    <button type="button" class="jour__numero" aria-pressed="true">
                                        19<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">10 h 30 · Petite Ourse</li>
                                                                                            <li class="pastille-jour type--atelier">14 h · Fusée à eau</li>
                                                                                    </ul>
                                                                        <span class="jour__plus">+ 3 autres</span>                                </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        20<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">15 h · Constellations</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                        </tr>
                                    <tr>
                                                                                    <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        21<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                    <span class="jour__phenomene"><span aria-hidden="true">✦</span> Solstice</span>
                                                                                                                <ul>
                                                                                            <li class="pastille-jour type--evenement">17 h · Solstice d’hiver</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        22<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        23<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--atelier">14 h · Carte du ciel</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour jour--ferme">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        24<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                        <span class="jour__ferme">Fermé</span>                                                                                                                                            </td>
                                                                                                                <td class="jour jour--ferme">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        25<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                        <span class="jour__ferme">Fermé</span>                                                                                                                                            </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        26<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--soiree">21 h · Ciné-dôme</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        27<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--seance">15 h · Le grand plongeon</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                        </tr>
                                    <tr>
                                                                                    <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        28<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        29<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        30<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                        <ul>
                                                                                            <li class="pastille-jour type--evenement">18 h · Ciel du Nouvel An</li>
                                                                                    </ul>
                                                                                                        </td>
                                                                                                                <td class="jour">
                                    <button type="button" class="jour__numero" aria-pressed="false">
                                        31<span class="visuellement-cache"> décembre</span>
                                    </button>
                                                                                                                                                                                                                    </td>
                                                                                                                <td class="jour jour--hors-mois" aria-hidden="true"><span class="jour__numero">1</span></td>
                                                                                                                <td class="jour jour--hors-mois" aria-hidden="true"><span class="jour__numero">2</span></td>
                                                                                                                <td class="jour jour--hors-mois" aria-hidden="true"><span class="jour__numero">3</span></td>
                                                                        </tr>
                            </tbody>
        </table>

        <p class="cal-mois__note">Touchez un jour pour voir ses rendez-vous et les places restantes juste en dessous.</p>
    </section>

        <section class="cal-jour" aria-labelledby="titre-jour" aria-live="polite">
        <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp; Au programme du jour choisi</p>
        <h2 id="titre-jour">Samedi 19 décembre</h2>
        <p class="cal-jour__resume">6 rendez-vous · places mises à jour en temps réel</p>

                        <ul class="cal-jour__liste">
                            <li class="rendez-vous etat--disponible">
                    <time>10 h 30</time>
                    <p class="rendez-vous__type type--seance">Séance</p>
                    <h3>Petite Ourse cherche la Lune</h3>
                    <p class="rendez-vous__public">3 – 6 ans · 30 min</p>
                                            <p class="rendez-vous__places">46 places restantes sur 80</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 42.5%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 34 sur 80</span></p>
                    <p class="rendez-vous__etat">Disponible</p>
                                            <a class="bouton-dore" href="#">Réserver<span class="visuellement-cache"> · Petite Ourse cherche la Lune</span></a>
                                    </li>
                            <li class="rendez-vous etat--dernieres">
                    <time>14 h 00</time>
                    <p class="rendez-vous__type type--atelier">Atelier</p>
                    <h3>Atelier fusée à eau</h3>
                    <p class="rendez-vous__public">7 – 11 ans · 1 h 30</p>
                                            <p class="rendez-vous__places">3 places restantes sur 16</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 81.25%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 13 sur 16</span></p>
                    <p class="rendez-vous__etat">Dernières places</p>
                                            <a class="bouton-dore" href="#">Réserver<span class="visuellement-cache"> · Atelier fusée à eau</span></a>
                                    </li>
                            <li class="rendez-vous etat--disponible">
                    <time>15 h 00</time>
                    <p class="rendez-vous__type type--seance">Séance</p>
                    <h3>Le grand plongeon</h3>
                    <p class="rendez-vous__public">Tous publics · 45 min</p>
                                            <p class="rendez-vous__places">18 places restantes sur 120</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 85%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 102 sur 120</span></p>
                    <p class="rendez-vous__etat">Disponible</p>
                                            <a class="bouton-dore" href="#">Réserver<span class="visuellement-cache"> · Le grand plongeon</span></a>
                                    </li>
                            <li class="rendez-vous etat--complet">
                    <time>16 h 30</time>
                    <p class="rendez-vous__type type--atelier">Atelier</p>
                    <h3>Observer le Soleil en sécurité</h3>
                    <p class="rendez-vous__public">Dès 8 ans · 1 h</p>
                                            <p class="rendez-vous__places">Aucune place · liste d’attente ouverte</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 100%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 12 sur 12</span></p>
                    <p class="rendez-vous__etat">Complet</p>
                                            <a class="bouton-contour" href="#">Liste d’attente<span class="visuellement-cache"> · Observer le Soleil en sécurité</span></a>
                                    </li>
                            <li class="rendez-vous etat--disponible">
                    <time>18 h 00</time>
                    <p class="rendez-vous__type type--seance">Séance</p>
                    <h3>Aux confins du Système solaire</h3>
                    <p class="rendez-vous__public">Dès 12 ans · 55 min</p>
                                            <p class="rendez-vous__places">52 places restantes sur 120</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 56.67%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 68 sur 120</span></p>
                    <p class="rendez-vous__etat">Disponible</p>
                                            <a class="bouton-dore" href="#">Réserver<span class="visuellement-cache"> · Aux confins du Système solaire</span></a>
                                    </li>
                            <li class="rendez-vous etat--dernieres">
                    <time>21 h 00</time>
                    <p class="rendez-vous__type type--soiree">Soirée</p>
                    <h3>Ciné-dôme : Interstellar</h3>
                    <p class="rendez-vous__public">Dès 12 ans · 2 h 50</p>
                                            <p class="rendez-vous__places">6 places restantes sur 110</p>
                                        <span class="rendez-vous__jauge" aria-hidden="true"><span style="width: 94.55%"></span></span>
                    <p class="rendez-vous__legende">Places réservées<span class="visuellement-cache"> : 104 sur 110</span></p>
                    <p class="rendez-vous__etat">Dernières places</p>
                                            <a class="bouton-dore" href="#">Réserver<span class="visuellement-cache"> · Ciné-dôme : Interstellar</span></a>
                                    </li>
                    </ul>
    </section>

        <section class="cal-export" aria-labelledby="titre-export">
        <div class="cal-export__carte">
            <img class="decor-coin cal-export__coin" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="decor-coin cal-export__coin cal-export__coin--droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="cal-export__illustration" src="/images/calendrier/agenda.svg" alt="" aria-hidden="true">

            <h2 id="titre-export">Ajoutez les rendez-vous à votre agenda</h2>
            <p class="cal-export__texte">Exportez un rendez-vous, une sélection filtrée ou abonnez-vous au flux du dôme : les nouveaux événements apparaîtront tout seuls.</p>

            <div class="cal-export__boutons">
                <a class="bouton-dore" href="#" download>Télécharger le fichier .ics&nbsp; <span aria-hidden="true">↓</span></a>
                <a class="bouton-contour" href="#">Google Agenda</a>
                <a class="bouton-contour" href="#">Apple Calendrier</a>
                <a class="bouton-contour" href="#">Outlook</a>
            </div>

            <fieldset class="cal-export__contenu">
                <legend>Ce que contient l’export</legend>
                <label class="interrupteur"><input type="checkbox" role="switch" checked> <span><strong>Mes filtres actuels</strong> <small>24 rendez-vous</small></span></label>
                <label class="interrupteur"><input type="checkbox" role="switch" checked> <span><strong>Phénomènes célestes</strong> <small>Géminides, solstice…</small></span></label>
                <label class="interrupteur"><input type="checkbox" role="switch"> <span><strong>Mes réservations</strong> <small>Connexion requise</small></span></label>
            </fieldset>

            <label class="cal-export__libelle" for="lien-abonnement">S’abonner au flux</label>
            <input class="cal-export__lien" id="lien-abonnement" type="text" value="webcal://dome-uranie.fr/agenda.ics" readonly>
            <button class="bouton-contour cal-export__copier" type="button">Copier le lien</button>
        </div>
    </section>

        <section id="phenomenes" class="cal-phenomenes" aria-labelledby="titre-phenomenes">
        <div class="cal-voile cal-voile--bleu" aria-hidden="true"></div>
        <img class="cal-frise cal-frise--20" src="/images/ornements/frise.svg" alt="" aria-hidden="true">

        <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp;&nbsp; À observer bientôt &nbsp;&nbsp;<span aria-hidden="true">✦</span></p>
        <h2 id="titre-phenomenes">Les phénomènes célestes à venir</h2>
        <p class="cal-phenomenes__intro">Où regarder, à quelle heure et avec quoi : nos médiateurs vous préparent à chaque rendez-vous du ciel.</p>
        <img class="cal-phenomenes__mascotte" src="/images/mascottes/uranie.webp" alt="" aria-hidden="true">

                <ol class="cal-frise-temps">
                            <li class="phenomene phenomene--prochain" style="--i: 0">
                    <p class="phenomene__date">13 – 14 déc. 2026</p>
                    <div class="phenomene__carte">
                        <span class="phenomene__medaillon" aria-hidden="true">
                            <img src="/images/calendrier/perles.png" alt="">
                            <img src="/images/calendrier/picto-geminides.svg" alt="">
                        </span>
                        <h3>Les Géminides</h3>
                        <p class="phenomene__texte">Jusqu’à 120 météores par heure, vers le sud-est.</p>
                        <p class="phenomene__instrument"><span aria-hidden="true">◉</span> À l’œil nu</p>
                        <p class="phenomene__moment"><span aria-hidden="true">☾</span> Après 22 h</p>
                        <label class="interrupteur">
                            <input type="checkbox" role="switch">
                            <span><strong>Me prévenir<span class="visuellement-cache"> pour Les Géminides</span></strong> <small>1 e-mail, avec accord</small></span>
                        </label>
                        <a class="phenomene__lien" href="#">Séance associée<span class="visuellement-cache"> à Les Géminides</span>&nbsp; <span aria-hidden="true">→</span></a>
                    </div>
                </li>
                            <li class="phenomene" style="--i: 1">
                    <p class="phenomene__date">21 déc. 2026</p>
                    <div class="phenomene__carte">
                        <span class="phenomene__medaillon" aria-hidden="true">
                            <img src="/images/calendrier/perles.png" alt="">
                            <img src="/images/calendrier/picto-solstice.svg" alt="">
                        </span>
                        <h3>Solstice d’hiver</h3>
                        <p class="phenomene__texte">La nuit la plus longue de l’année : idéale pour observer.</p>
                        <p class="phenomene__instrument"><span aria-hidden="true">◉</span> À l’œil nu</p>
                        <p class="phenomene__moment"><span aria-hidden="true">☾</span> Toute la nuit</p>
                        <label class="interrupteur">
                            <input type="checkbox" role="switch">
                            <span><strong>Me prévenir<span class="visuellement-cache"> pour Solstice d’hiver</span></strong> <small>1 e-mail, avec accord</small></span>
                        </label>
                        <a class="phenomene__lien" href="#">Séance associée<span class="visuellement-cache"> à Solstice d’hiver</span>&nbsp; <span aria-hidden="true">→</span></a>
                    </div>
                </li>
                            <li class="phenomene" style="--i: 2">
                    <p class="phenomene__date">3 – 4 janv. 2027</p>
                    <div class="phenomene__carte">
                        <span class="phenomene__medaillon" aria-hidden="true">
                            <img src="/images/calendrier/perles.png" alt="">
                            <img src="/images/calendrier/picto-quadrantides.svg" alt="">
                        </span>
                        <h3>Les Quadrantides</h3>
                        <p class="phenomene__texte">Une pluie brève mais intense, en fin de nuit.</p>
                        <p class="phenomene__instrument"><span aria-hidden="true">◉</span> À l’œil nu</p>
                        <p class="phenomene__moment"><span aria-hidden="true">☾</span> Avant l’aube</p>
                        <label class="interrupteur">
                            <input type="checkbox" role="switch">
                            <span><strong>Me prévenir<span class="visuellement-cache"> pour Les Quadrantides</span></strong> <small>1 e-mail, avec accord</small></span>
                        </label>
                        <a class="phenomene__lien" href="#">Séance associée<span class="visuellement-cache"> à Les Quadrantides</span>&nbsp; <span aria-hidden="true">→</span></a>
                    </div>
                </li>
                            <li class="phenomene" style="--i: 3">
                    <p class="phenomene__date">2 août 2027</p>
                    <div class="phenomene__carte">
                        <span class="phenomene__medaillon" aria-hidden="true">
                            <img src="/images/calendrier/perles.png" alt="">
                            <img src="/images/calendrier/picto-eclipse.svg" alt="">
                        </span>
                        <h3>Éclipse partielle de Soleil</h3>
                        <p class="phenomene__texte">La Lune grignote le Soleil en fin de matinée.</p>
                        <p class="phenomene__instrument"><span aria-hidden="true">◉</span> Lunettes spéciales</p>
                        <p class="phenomene__moment"><span aria-hidden="true">☾</span> 10 h – 12 h</p>
                        <label class="interrupteur">
                            <input type="checkbox" role="switch">
                            <span><strong>Me prévenir<span class="visuellement-cache"> pour Éclipse partielle de Soleil</span></strong> <small>1 e-mail, avec accord</small></span>
                        </label>
                        <a class="phenomene__lien" href="#">Séance associée<span class="visuellement-cache"> à Éclipse partielle de Soleil</span>&nbsp; <span aria-hidden="true">→</span></a>
                    </div>
                </li>
                            <li class="phenomene" style="--i: 4">
                    <p class="phenomene__date">12 – 13 août 2027</p>
                    <div class="phenomene__carte">
                        <span class="phenomene__medaillon" aria-hidden="true">
                            <img src="/images/calendrier/perles.png" alt="">
                            <img src="/images/calendrier/picto-perseides.svg" alt="">
                        </span>
                        <h3>Les Perséides</h3>
                        <p class="phenomene__texte">Les étoiles filantes de l’été, la nuit des étoiles.</p>
                        <p class="phenomene__instrument"><span aria-hidden="true">◉</span> À l’œil nu</p>
                        <p class="phenomene__moment"><span aria-hidden="true">☾</span> Toute la nuit</p>
                        <label class="interrupteur">
                            <input type="checkbox" role="switch">
                            <span><strong>Me prévenir<span class="visuellement-cache"> pour Les Perséides</span></strong> <small>1 e-mail, avec accord</small></span>
                        </label>
                        <a class="phenomene__lien" href="#">Séance associée<span class="visuellement-cache"> à Les Perséides</span>&nbsp; <span aria-hidden="true">→</span></a>
                    </div>
                </li>
                    </ol>
    </section>

        <section id="rendez-vous-reguliers" class="cal-reguliers" aria-labelledby="titre-reguliers">
        <img class="cal-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <h2 id="titre-reguliers">Les rendez-vous réguliers</h2>
        <p class="cal-reguliers__intro">Chaque semaine et chaque mois, les mêmes rituels : notez-les une fois, revenez quand vous voulez.</p>

                <ul class="cal-semaine">
                            <li class="est-ferme" style="--i: 0">
                    <h3><small>Chaque</small> <abbr title="lundi">lun.</abbr></h3>
                                            <p>Dôme fermé au public<br>(accueil des groupes)</p>
                                    </li>
                            <li class="" style="--i: 1">
                    <h3><small>Chaque</small> <abbr title="mardi">mar.</abbr></h3>
                                            <ul>
                                                            <li class="type--seance"><time>15 h</time> Le grand plongeon</li>
                                                    </ul>
                                    </li>
                            <li class="" style="--i: 2">
                    <h3><small>Chaque</small> <abbr title="mercredi">mer.</abbr></h3>
                                            <ul>
                                                            <li class="type--seance"><time>10 h 30</time> Mercredis des petits</li>
                                                            <li class="type--atelier"><time>14 h</time> Atelier découverte</li>
                                                    </ul>
                                    </li>
                            <li class="" style="--i: 3">
                    <h3><small>Chaque</small> <abbr title="jeudi">jeu.</abbr></h3>
                                            <ul>
                                                            <li class="type--seance"><time>18 h</time> Aux confins…</li>
                                                    </ul>
                                    </li>
                            <li class="" style="--i: 4">
                    <h3><small>Chaque</small> <abbr title="vendredi">ven.</abbr></h3>
                                            <ul>
                                                            <li class="type--soiree"><time>21 h</time> Ciel du vendredi</li>
                                                    </ul>
                                    </li>
                            <li class="" style="--i: 5">
                    <h3><small>Chaque</small> <abbr title="samedi">sam.</abbr></h3>
                                            <ul>
                                                            <li class="type--seance"><time>10 h 30</time> Petite Ourse</li>
                                                            <li class="type--atelier"><time>16 h</time> Observer le Soleil</li>
                                                            <li class="type--seance"><time>18 h</time> Aux confins…</li>
                                                    </ul>
                                    </li>
                            <li class="" style="--i: 6">
                    <h3><small>Chaque</small> <abbr title="dimanche">dim.</abbr></h3>
                                            <ul>
                                                            <li class="type--seance"><time>11 h</time> Contes du ciel</li>
                                                            <li class="type--seance"><time>15 h</time> Constellations</li>
                                                    </ul>
                                    </li>
                    </ul>

        <h3 class="sur-titre cal-reguliers__sous-titre">Chaque mois et chaque année</h3>
        <ul class="cal-rituels">
            <li><span aria-hidden="true">☾</span> <p>1er vendredi</p> <h4>Jazz sous la voûte</h4> <p>Soirée musicale · 21 h</p></li>
            <li><span aria-hidden="true">✦</span> <p>Dernier samedi</p> <h4>Ciné-dôme</h4> <p>Un film projeté sur la voûte</p></li>
            <li><span aria-hidden="true">●</span> <p>À chaque nouvelle Lune</p> <h4>Nuit noire</h4> <p>Observation au télescope sur la terrasse</p></li>
            <li><span aria-hidden="true">✧</span> <p>Chaque mois d’août</p> <h4>La Nuit des étoiles</h4> <p>Pique-nique et Perséides</p></li>
        </ul>

        <a class="bouton-contour cal-reguliers__bouton" href="#" download>Ajouter les rendez-vous réguliers à mon agenda&nbsp; <span aria-hidden="true">↓</span></a>
    </section>

        <section id="compte-a-rebours" class="cal-rebours" aria-labelledby="titre-compte">
        <div class="cal-voile" aria-hidden="true"></div>
        <img class="cal-rebours__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">

        <div class="cal-rebours__carte">
            <div class="filtres cal-rebours__choix" role="group" aria-label="Compte à rebours vers" data-vue-filtres>
                <button type="button" :aria-pressed="String(cible === 'evenement')" @click="cible = 'evenement'">Prochain événement céleste</button>
                <button type="button" :aria-pressed="String(cible === 'seance')" @click="cible = 'seance'">Prochaine séance</button>
            </div>

            <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp; Le ciel vous donne rendez-vous dans</p>

                        <p class="cal-rebours__chiffres" role="timer" aria-live="off">
                <span><strong :key="'j' + restant.jours" class="bascule">{{ restant.jours }}</strong> jours</span><span aria-hidden="true">:</span>
                <span><strong :key="'h' + restant.heures" class="bascule">{{ restant.heures }}</strong> heures</span><span aria-hidden="true">:</span>
                <span><strong :key="'m' + restant.minutes" class="bascule">{{ restant.minutes }}</strong> minutes</span><span aria-hidden="true">:</span>
                <span><strong :key="'s' + restant.secondes" class="bascule">{{ restant.secondes }}</strong> secondes</span>
            </p>

            <h2 id="titre-compte">{{ cible === 'evenement' ? phenomene.titre : 'Prochaine séance' }}</h2>
            <p class="cal-rebours__texte">{{ cible === 'evenement' ? phenomene.texte : seanceTexte }}</p>

            <div class="cal-rebours__actions">
                <a class="bouton-dore" href="/billetterie">{{ cible === 'evenement' ? phenomene.bouton : 'Réserver cette séance' }}</a>
                <button class="bouton-contour" type="button">Me prévenir la veille</button>
            </div>
        </div>
        <img class="cal-rebours__mascotte" src="/images/mascottes/uranie.webp" alt="" aria-hidden="true">
    </section>

        <section id="souvenirs" class="cal-souvenirs" aria-labelledby="titre-souvenirs">
        <img class="cal-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="sur-titre"><span aria-hidden="true">✦</span>&nbsp;&nbsp; Album du dôme &nbsp;&nbsp;<span aria-hidden="true">✦</span></p>
        <h2 id="titre-souvenirs">Souvenirs sous les étoiles</h2>

        <div class="filtres cal-souvenirs__annees" role="group" aria-label="Filtrer par année">
            <button type="button" aria-pressed="true">Toutes</button>
            <button type="button" aria-pressed="false">2025</button>
            <button type="button" aria-pressed="false">2024</button>
            <button type="button" aria-pressed="false">2023</button>
        </div>

        <div class="cal-carrousel" role="region" aria-roledescription="carrousel" aria-label="Souvenirs"
             @mouseenter="enPause = true" @mouseleave="enPause = false" @focusin="enPause = true" @focusout="enPause = false">
            <div class="image-a-integrer cal-carrousel__precedente" data-couche="lateral" aria-hidden="true"><span>◌&nbsp; IMAGE · {{ souvenirs[indice(courant - 1)].titre }} — {{ souvenirs[indice(courant - 1)].image }}</span></div>
            <div class="image-a-integrer cal-carrousel__suivante" data-couche="lateral" aria-hidden="true"><span>◌&nbsp; IMAGE · {{ souvenirs[indice(courant + 1)].titre }} — {{ souvenirs[indice(courant + 1)].image }}</span></div>
            <Transition name="fondu-souvenir" mode="out-in">
                <figure :key="courant" class="cal-carrousel__principale" aria-roledescription="diapositive" :aria-label="`${courant + 1} sur ${souvenirs.length}`">
                    <div class="image-a-integrer" role="img" :aria-label="souvenirs[courant].image"><span aria-hidden="true">◌&nbsp; IMAGE · {{ souvenirs[courant].image }}</span></div>
                    <figcaption>
                        <p>{{ souvenirs[courant].date }}</p>
                        <h3>{{ souvenirs[courant].titre }}</h3>
                        <p>{{ souvenirs[courant].texte }}</p>
                    </figcaption>
                </figure>
            </Transition>
            <button class="cal-carrousel__fleche cal-carrousel__fleche--precedent" type="button" aria-label="Souvenir précédent" @click="allerA(courant - 1)">←</button>
            <button class="cal-carrousel__fleche cal-carrousel__fleche--suivant" type="button" aria-label="Souvenir suivant" @click="allerA(courant + 1)">→</button>
            <div class="cal-carrousel__points" role="group" aria-label="Choisir un souvenir">
                <button v-for="(x, i) in souvenirs" :key="i" type="button" :aria-current="i === courant ? 'true' : undefined" :aria-label="`Souvenir ${i + 1}`" @click="allerA(i)"></button>
            </div>
        </div>
    </section>
</template>
