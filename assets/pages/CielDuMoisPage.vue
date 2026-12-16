<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { reduit } from '../composables/useSite'
import { locale, traduireMessage } from '../composables/useLangue'

/* ---------- ISS en direct : la station avance le long de l'orbite (données toutes les 5 s) ----------
   Modèle d'orbite simplifié (période 92,7 min, inclinaison 51,6°), à remplacer par une API de suivi. */
const PERIODE = 92.68 * 60
const LARGEUR = 1248
const issX = ref(520)
let origine = 0
const phi = computed(() => (2 * Math.PI * issX.value) / LARGEUR)
const issY = computed(() => 280 - 180 * Math.sin(phi.value))
const latitude = computed(() => 51.6 * Math.sin(phi.value))
const longitude = computed(() => ((((-28.7 + ((issX.value - 520) / LARGEUR) * 360) + 540) % 360) - 180))
const fr = (n, d = 1) => Math.abs(n).toFixed(d).replace('.', ',')
const latTexte = computed(() => `${fr(latitude.value)}° ${latitude.value >= 0 ? 'N' : 'S'}`)
const lonTexte = computed(() => `${fr(longitude.value)}° ${longitude.value >= 0 ? 'E' : 'O'}`)
const altitude = ref(418)
const vitesse = ref(27580)
const region = computed(() => {
  const la = latitude.value, lo = longitude.value
  if (lo > -70 && lo < -10) return la > 0 ? 'l’Atlantique Nord' : 'l’Atlantique Sud'
  if (lo >= -10 && lo < 40) return la > 35 ? 'l’Europe' : 'l’Afrique'
  if (lo >= 40 && lo < 100) return la > 25 ? 'l’Asie centrale' : 'l’océan Indien'
  if (lo >= 100 && lo < 150) return la > 20 ? 'l’Asie de l’Est' : la > -10 ? 'l’Indonésie' : 'l’Australie'
  if (lo >= -130 && lo <= -70) return la > 15 ? 'l’Amérique du Nord' : 'l’Amérique du Sud'
  return 'le Pacifique'
})
const issStyle = computed(() => ({ left: `${issX.value}px`, top: `${issY.value}px` }))
const legendeStyle = computed(() => ({ left: `${Math.min(issX.value + 42, LARGEUR - 260)}px`, top: `${issY.value - 62}px` }))
const enBoucle = ref(false)

/* Prochain passage visible : compte à rebours en direct */
const maintenant = ref(new Date(2026, 11, 12, 12, 30, 0).getTime()) // heure de la maquette au pré-rendu
const passage = computed(() => {
  let c = new Date(2026, 11, 16, 18, 42, 0).getTime()
  while (c <= maintenant.value) c += 86400000
  return c
})
const deux = (n) => String(n).padStart(2, '0')
const passageDate = computed(() => {
  const d = new Date(passage.value)
  const jour = d.toLocaleDateString(locale.value, { weekday: 'long', day: 'numeric', month: 'long' })
  const heure = locale.value === 'fr' ? '18 h 42' : d.toLocaleTimeString(locale.value, { hour: 'numeric', minute: '2-digit' })
  return traduireMessage('¤ · ¤ · d’ouest en est, 5 min', jour.charAt(0).toUpperCase() + jour.slice(1), heure)
})
const passageRebours = computed(() => {
  const s = Math.max(0, Math.floor((passage.value - maintenant.value) / 1000))
  return `${Math.floor(s / 86400)} j ${deux(Math.floor(s / 3600) % 24)} h ${deux(Math.floor(s / 60) % 60)} min`
})

/* ---------- Tracé du top 10 : se dessine étoile par étoile au défilement ---------- */
const sectionTop = ref(null)
const etape = ref(10)
const avance = ref(1)
const traceStyle = computed(() => {
  const p = avance.value
  if (p >= 1) return {}
  if (p <= 0.5) {
    const a = (p * 2 * 100).toFixed(2)
    return { clipPath: `polygon(0 0, ${a}% 0, ${a}% 50%, 0 50%)` }
  }
  const b = (100 - (p - 0.5) * 2 * 100).toFixed(2)
  return { clipPath: `polygon(0 0, 100% 0, 100% 100%, ${b}% 100%, ${b}% 50%, 0 50%)` }
})
let image = 0
function suivreTop() {
  image = 0
  const el = sectionTop.value
  if (!el) return
  if (reduit()) { avance.value = 1; etape.value = 10; return }
  const r = el.getBoundingClientRect(), h = window.innerHeight
  // commence quand la section entre à 80 % de l'écran, terminé quand son milieu atteint le haut du tiers
  const p = Math.min(1, Math.max(0, (h * 0.8 - r.top) / (r.height * 0.55)))
  avance.value = p
  etape.value = Math.round(p * 10)
}
const surDefilement = () => { if (!image) image = requestAnimationFrame(suivreTop) }

let minuteurIss = 0, minuteurHorloge = 0
function majIss() {
  const ecoule = (Date.now() - origine) / 1000
  issX.value = (520 + (LARGEUR * ecoule) / PERIODE) % LARGEUR
  altitude.value = Math.round(417 + Math.sin(ecoule / 900) * 2)
  vitesse.value = Math.round(27580 + Math.sin(ecoule / 700) * 12)
}
onMounted(() => {
  origine = Date.now()
  enBoucle.value = true
  minuteurIss = setInterval(majIss, 5000)
  maintenant.value = Date.now()
  minuteurHorloge = setInterval(() => { maintenant.value = Date.now() }, 1000)
  suivreTop()
  window.addEventListener('scroll', surDefilement, { passive: true })
})
onBeforeUnmount(() => {
  clearInterval(minuteurIss); clearInterval(minuteurHorloge); cancelAnimationFrame(image)
  window.removeEventListener('scroll', surDefilement)
})
</script>

<template>
<img class="ciel-immersif" src="/images/ciel/ciel-immersif.svg" alt="" aria-hidden="true">

        <section class="ciel-entete" aria-labelledby="titre-page">
        <img class="ciel-entete__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <nav class="fil-ariane visuellement-cache" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li aria-current="page">Le ciel du mois</li>
            </ol>
        </nav>

        <ul class="ciel-entete__reperes">
            <li><span aria-hidden="true">☾</span> Pleine Lune <strong>Jeudi 24 décembre</strong></li>
            <li><span aria-hidden="true">✦</span> Nuit la plus longue <strong>Solstice · lundi 21 déc.</strong></li>
        </ul>

        <h1 id="titre-page">Le ciel du mois</h1>
        <p class="ciel-entete__intro">Les nuits les plus longues de l’année : planètes brillantes, pluie des Géminides et Orion qui se lève. Levez les yeux, on vous guide.</p>

        <img class="ciel-entete__arc" src="/images/ciel/arc-des-phases.svg" alt="" aria-hidden="true">
        <ol class="phases-lune" aria-label="Phases de la Lune en décembre">
            <li><img src="/images/ciel/lune-gibbeuse.svg" alt=""><time datetime="12-01">1 déc.</time> Gibbeuse</li>
            <li><img src="/images/ciel/lune-nouvelle.svg" alt=""><time datetime="12-09">9 déc.</time> Nouvelle Lune</li>
            <li><img src="/images/ciel/lune-premier-quartier.svg" alt=""><time datetime="12-16">16 déc.</time> Premier quartier</li>
            <li><span class="phases-lune__pleine"></span><time datetime="12-24">24 déc.</time> Pleine Lune</li>
            <li><img src="/images/ciel/lune-dernier-quartier.svg" alt=""><time datetime="12-31">31 déc.</time> Dernier quartier</li>
        </ol>

        <div class="ciel-entete__planetes" aria-hidden="true">
            <img class="planete planete--saturne" src="/images/ciel/planete-saturne.svg" alt="">
            <img class="planete planete--anneau" src="/images/ciel/anneau-saturne.svg" alt="">
            <img class="planete planete--jupiter" src="/images/ciel/planete-jupiter.svg" alt="">
            <img class="planete planete--mars" src="/images/ciel/planete-mars.svg" alt="">
        </div>
        <img class="ciel-entete__mascotte" src="/images/mascottes/uranie.webp" alt="">
    </section>

        <section class="astres" aria-labelledby="titre-astres">
        <img class="ciel-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <img class="astres__orbite" src="/images/ciel/orbite.svg" alt="" aria-hidden="true">

        <p class="sur-titre"><span aria-hidden="true">✦&nbsp;</span> Ce mois-ci dans le ciel</p>
        <h2 id="titre-astres">Les astres du moment</h2>
        <p class="astres__intro">Planètes, Lune et constellations : nos articles pour les reconnaître, comprendre ce qu’on voit et savoir quand regarder.</p>

        <article class="article-une">
            <span class="astre-image astre-image--grande" role="img" aria-label="Jupiter et ses bandes nuageuses, quatre lunes galiléennes alignées"></span>
            <div class="article-une__texte">
                <p class="sur-titre">Planète · À la une</p>
                <h3>Jupiter, reine des nuits d’hiver</h3>
                <p>La géante gazeuse brille toute la nuit. Aux jumelles, ses quatre plus grandes lunes apparaissent comme de petites perles alignées.</p>
                <p class="meta">6 min de lecture&nbsp; ·&nbsp; Visible toute la nuit</p>
                <a class="bouton-contour" href="#"><span aria-hidden="true">Lire l’article&nbsp; →</span><span class="visuellement-cache">Lire l’article « Jupiter, reine des nuits d’hiver »</span></a>
            </div>
        </article>

        <ul class="astres__articles">
            <li class="astre astre--saturne">
                <span class="astre-image" role="img" aria-label="Saturne et ses anneaux inclinés"></span>
                <article>
                    <p class="sur-titre">Planète</p>
                    <h3>Saturne au crépuscule</h3>
                    <p>Basse au sud-ouest dès la tombée de la nuit.</p>
                    <a href="#">Lire l’article<span class="visuellement-cache"> « Saturne au crépuscule »</span>&nbsp; <span aria-hidden="true">→</span></a>
                </article>
            </li>
            <li class="astre astre--lune">
                <span class="astre-image" role="img" aria-label="Gros plan sur les cratères de la Lune au terminateur"></span>
                <article>
                    <p class="sur-titre">Satellite</p>
                    <h3>La Lune de décembre</h3>
                    <p>Pleine Lune le 24 : la plus haute de l’année.</p>
                    <a href="#">Lire l’article<span class="visuellement-cache"> « La Lune de décembre »</span>&nbsp; <span aria-hidden="true">→</span></a>
                </article>
            </li>
            <li class="astre astre--orion">
                <span class="astre-image" role="img" aria-label="Constellation d’Orion avec la nébuleuse"></span>
                <article>
                    <p class="sur-titre">Constellation</p>
                    <h3>Orion, le chasseur</h3>
                    <p>Il se lève à l’est vers 21 h, reconnaissable à sa ceinture.</p>
                    <a href="#">Lire l’article<span class="visuellement-cache"> « Orion, le chasseur »</span>&nbsp; <span aria-hidden="true">→</span></a>
                </article>
            </li>
            <li class="astre astre--pleiades">
                <span class="astre-image" role="img" aria-label="Amas bleuté des Pléiades"></span>
                <article>
                    <p class="sur-titre">Amas</p>
                    <h3>Les Pléiades</h3>
                    <p>Un petit essaim d’étoiles bleues, superbe aux jumelles.</p>
                    <a href="#">Lire l’article<span class="visuellement-cache"> « Les Pléiades »</span>&nbsp; <span aria-hidden="true">→</span></a>
                </article>
            </li>
        </ul>
    </section>

        <section ref="sectionTop" class="top-10" aria-labelledby="titre-top">
        <img class="ciel-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="sur-titre"><span aria-hidden="true">✦&nbsp;&nbsp;</span> Semaine du 14 au 20 décembre <span aria-hidden="true">&nbsp;&nbsp;✦</span></p>
        <h2 id="titre-top">Le top 10 à observer cette semaine</h2>

        <ul class="legende" aria-label="Légende des instruments">
            <li><span aria-hidden="true">◉&nbsp;</span> À l’œil nu</li>
            <li><span aria-hidden="true">◎&nbsp;</span> Aux jumelles</li>
            <li><span aria-hidden="true">⊕&nbsp;</span> Au télescope</li>
        </ul>

                <img class="top-10__trace" :style="traceStyle" src="/images/ciel/trace-top-10.svg" alt="" aria-hidden="true">
                <ol class="top-10__liste" :style="{ '--etape': etape }">
                            <li>
                    <h3>Pic des Géminides</h3>
                    <p>Lun. 14 · après 22 h</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>Jupiter au plus brillant</h3>
                    <p>Toute la semaine · est</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>Orion se lève</h3>
                    <p>Chaque soir · 21 h, est</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>La nébuleuse d’Orion</h3>
                    <p>Sous la ceinture · minuit</p>
                    <span class="top-10__icone" aria-hidden="true">◎</span><span class="visuellement-cache">Aux jumelles</span>
                </li>
                            <li>
                    <h3>Saturne et ses anneaux</h3>
                    <p>Crépuscule · sud-ouest</p>
                    <span class="top-10__icone" aria-hidden="true">⊕</span><span class="visuellement-cache">Au télescope</span>
                </li>
                            <li>
                    <h3>Les Pléiades</h3>
                    <p>Haut dans le ciel · 22 h</p>
                    <span class="top-10__icone" aria-hidden="true">◎</span><span class="visuellement-cache">Aux jumelles</span>
                </li>
                            <li>
                    <h3>Passage de l’ISS</h3>
                    <p>Mer. 16 · 18 h 42</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>Croissant de Lune</h3>
                    <p>Jeu. 17 · ouest, 18 h</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>Cassiopée au zénith</h3>
                    <p>Toute la nuit · nord</p>
                    <span class="top-10__icone" aria-hidden="true">◉</span><span class="visuellement-cache">À l’œil nu</span>
                </li>
                            <li>
                    <h3>Galaxie d’Andromède</h3>
                    <p>Nuit sans Lune · nord-est</p>
                    <span class="top-10__icone" aria-hidden="true">◎</span><span class="visuellement-cache">Aux jumelles</span>
                </li>
                    </ol>

        <p class="note">Classement d’exemple : à générer chaque semaine à partir des éphémérides.</p>
    </section>

        <section class="missions" aria-labelledby="titre-missions">
        <img class="ciel-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <p class="sur-titre"><span aria-hidden="true">✦&nbsp;</span> Le journal de bord spatial</p>
        <h2 id="titre-missions">Missions &amp; avancées</h2>

        <div class="filtres" role="group" aria-label="Filtrer par agence">
            <button type="button" aria-pressed="true">Toutes</button>
            <button type="button" aria-pressed="false">ESA</button>
            <button type="button" aria-pressed="false">NASA</button>
            <button type="button" aria-pressed="false">CNES</button>
            <button type="button" aria-pressed="false">JAXA</button>
            <button type="button" aria-pressed="false">ISRO</button>
        </div>

        <article class="mission-une">
            <div class="image-a-integrer mission-une__image" role="img" aria-label="Fusée sur son pas de tir au crépuscule, panache de vapeur, ciel étoilé">
                <span aria-hidden="true">◌&nbsp; IMAGE · Fusée sur son pas de tir au crépuscule, panache de vapeur, ciel étoilé</span>
            </div>
            <p class="agence">ESA · Lanceurs</p>
            <p class="meta">Il y a 2 jours</p>
            <h3>Ariane 6 : ce qu’il faut savoir sur le prochain lancement</h3>
            <p class="mission-une__texte">Charge utile, fenêtre de tir, retransmission en direct au dôme : notre médiateur décrypte la mission.</p>
            <a class="bouton-contour" href="#"><span aria-hidden="true">Lire l’article&nbsp; →</span><span class="visuellement-cache">Lire l’article « Ariane 6 »</span></a>
        </article>

                <ol class="fil-actualites">
                                        <li>
                    <article>
                        <div class="image-a-integrer fil-actualites__vignette" aria-hidden="true">
                            <span>◌&nbsp; IMAGE · Artemis : les astronautes s’entraînent pour le tour de la Lune</span>
                        </div>
                        <p class="fil-actualites__meta"><span class="agence">NASA</span> <span class="meta">Hier</span></p>
                        <h3><a href="#">Artemis : les astronautes s’entraînent pour le tour de la Lune</a></h3>
                        <p>Combinaisons, simulateurs, procédures : à quoi ressemble la préparation.</p>
                    </article>
                </li>
                            <li>
                    <article>
                        <div class="image-a-integrer fil-actualites__vignette" aria-hidden="true">
                            <span>◌&nbsp; IMAGE · JUICE file vers Jupiter et ses lunes glacées</span>
                        </div>
                        <p class="fil-actualites__meta"><span class="agence">ESA</span> <span class="meta">12 déc.</span></p>
                        <h3><a href="#">JUICE file vers Jupiter et ses lunes glacées</a></h3>
                        <p>La sonde européenne poursuit son long voyage vers le système jovien.</p>
                    </article>
                </li>
                            <li>
                    <article>
                        <div class="image-a-integrer fil-actualites__vignette" aria-hidden="true">
                            <span>◌&nbsp; IMAGE · James Webb dévoile une nouvelle pouponnière d’étoiles</span>
                        </div>
                        <p class="fil-actualites__meta"><span class="agence">NASA · ESA · CSA</span> <span class="meta">10 déc.</span></p>
                        <h3><a href="#">James Webb dévoile une nouvelle pouponnière d’étoiles</a></h3>
                        <p>Une image infrarouge spectaculaire, à voir en grand sous le dôme.</p>
                    </article>
                </li>
                            <li>
                    <article>
                        <div class="image-a-integrer fil-actualites__vignette" aria-hidden="true">
                            <span>◌&nbsp; IMAGE · Une station au sol française suit les satellites en direct</span>
                        </div>
                        <p class="fil-actualites__meta"><span class="agence">CNES</span> <span class="meta">8 déc.</span></p>
                        <h3><a href="#">Une station au sol française suit les satellites en direct</a></h3>
                        <p>Reportage dans les coulisses du suivi d’orbite.</p>
                    </article>
                </li>
                    </ol>

        <a class="missions__tout" href="#">Toutes les actualités spatiales&nbsp; <span aria-hidden="true">→</span></a>
        <p class="note">Titres et dates d’exemple : à alimenter par la rédaction.</p>
    </section>

        <section class="medias" aria-labelledby="titre-medias">
        <img class="ciel-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="sur-titre"><span aria-hidden="true">✦&nbsp;&nbsp;</span> Écouter et regarder le ciel <span aria-hidden="true">&nbsp;&nbsp;✦</span></p>
        <h2 id="titre-medias">Vidéos &amp; podcasts</h2>

        <div class="filtres" role="group" aria-label="Filtrer par format">
            <button type="button" aria-pressed="true">Tout</button>
            <button type="button" aria-pressed="false">Vidéos</button>
            <button type="button" aria-pressed="false">Podcasts</button>
        </div>

        <figure class="lecteur-video">
                        <div class="lecteur-video__ecran">
                <video preload="none" aria-describedby="titre-video">
                    <track kind="captions" srclang="fr" label="Français">
                </video>
                <span class="lecteur-video__affiche" aria-hidden="true">◌&nbsp; IMAGE · Plan large du dôme qui s’ouvre sur la Voie lactée, timelapse</span>
                <button class="lecteur-video__lecture" type="button" aria-label="Lire la vidéo « Une nuit sous le dôme, en accéléré »"></button>
            </div>
            <div class="lecteur-video__barre" aria-hidden="true">
                <span class="lecteur-video__progression"></span>
                <span class="lecteur-video__temps">04:12 / 12:30</span>
            </div>
            <figcaption>
                <p class="sur-titre">Vidéo · 12 min</p>
                <h3 id="titre-video">Une nuit sous le dôme, en accéléré</h3>
            </figcaption>
        </figure>

        <section class="a-suivre" aria-labelledby="titre-a-suivre">
            <h3 id="titre-a-suivre" class="sur-titre">À suivre</h3>
            <ul>
                <li><a href="#"><span class="image-a-integrer" aria-hidden="true"><span>◌&nbsp; IMAGE · Comment naissent les étoiles ?</span></span><span class="a-suivre__meta">Vidéo · 8 min</span><span class="a-suivre__titre">Comment naissent les étoiles ?</span></a></li>
                <li><a href="#"><span class="image-a-integrer" aria-hidden="true"><span>◌&nbsp; IMAGE · Les Géminides expliquées</span></span><span class="a-suivre__meta">Vidéo · 5 min</span><span class="a-suivre__titre">Les Géminides expliquées</span></a></li>
                <li><a href="#"><span class="image-a-integrer" aria-hidden="true"><span>◌&nbsp; IMAGE · Visite des coulisses du projecteur</span></span><span class="a-suivre__meta">Vidéo · 14 min</span><span class="a-suivre__titre">Visite des coulisses du projecteur</span></a></li>
            </ul>
        </section>

        <section class="podcasts" aria-labelledby="titre-podcasts">
            <h3 id="titre-podcasts" class="sur-titre">Les podcasts du dôme</h3>
            <ul>
                <li class="podcast">
                    <button type="button" aria-label="Écouter « La Lune, notre plus proche voisine »"></button>
                    <p class="meta">Ép. 12 · 28 min</p>
                    <h4>La Lune, notre plus proche voisine</h4>
                    <img src="/images/ciel/onde-1.svg" alt="">
                </li>
                <li class="podcast">
                    <button type="button" aria-label="Écouter « Écouter le bruit des étoiles »"></button>
                    <p class="meta">Ép. 11 · 34 min</p>
                    <h4>Écouter le bruit des étoiles</h4>
                    <img src="/images/ciel/onde-2.svg" alt="">
                </li>
                <li class="podcast">
                    <button type="button" aria-label="Écouter « Femmes astronomes oubliées »"></button>
                    <p class="meta">Ép. 10 · 41 min</p>
                    <h4>Femmes astronomes oubliées</h4>
                    <img src="/images/ciel/onde-3.svg" alt="">
                </li>
            </ul>
        </section>
    </section>

        <section class="iss" aria-labelledby="titre-iss">
        <img class="ciel-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <p class="sur-titre"><span class="point-direct" aria-hidden="true"></span> En direct · mise à jour toutes les 5 s</p>
        <h2 id="titre-iss">Où est la Station spatiale ?</h2>

                <figure class="iss__carte">
            <img src="/images/ciel/carte-iss-fond.svg" :alt="`Carte du monde : l’ISS est au-dessus de ${region}`">
            <span class="iss__station" :class="{ 'est-en-route': enBoucle }" :style="issStyle" aria-hidden="true"><span class="iss__zone"></span><span class="iss__icone"></span></span>
            <span class="iss__carte-note" aria-hidden="true">◌&nbsp; IMAGE · Carte du monde façon gravure ancienne, continents en traits dorés sur fond bleu nuit</span>
            <figcaption :style="legendeStyle" :class="{ 'est-en-route': enBoucle }">ISS · au-dessus de {{ region }}</figcaption>
        </figure>

        <dl class="iss__donnees" aria-live="polite">
            <div><dt>Latitude</dt><dd>{{ latTexte }}</dd></div>
            <div><dt>Longitude</dt><dd>{{ lonTexte }}</dd></div>
            <div><dt>Altitude</dt><dd>{{ altitude }} km</dd></div>
            <div><dt>Vitesse</dt><dd>{{ vitesse.toLocaleString(locale) }} km/h</dd></div>
            <div><dt>Équipage à bord</dt><dd>7 astronautes</dd></div>
        </dl>

        <div class="iss__passage">
            <p class="sur-titre">Prochain passage visible depuis le dôme</p>
            <p class="iss__passage-date">{{ passageDate }}</p>
            <p class="iss__compte">Dans <strong role="timer">{{ passageRebours }}</strong></p>
            <button class="bouton-dore" type="button">M’alerter du passage</button>
        </div>

        <p class="note">Position et données d’exemple : à brancher sur une API de suivi de l’ISS (mise à jour toutes les 5 s).</p>
    </section>

        <section class="ciel-newsletter" aria-labelledby="titre-newsletter">
        <img class="ciel-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <div class="ciel-newsletter__carte">
            <img class="ciel-newsletter__illustration" src="/images/ciel/lettre-celeste-grande.svg" alt="">
            <h2 id="titre-newsletter">NEWSLETTER</h2>
            <p class="ciel-newsletter__texte">Le ciel du mois, les phénomènes à ne pas manquer et nos prochains rendez-vous, directement dans votre boîte mail.</p>

            <form method="post">
                <div class="champ">
                    <label for="newsletter-email">Votre adresse e-mail</label>
                    <input id="newsletter-email" name="email" type="email" placeholder="vous@exemple.fr" autocomplete="email" required>
                </div>
                <button class="bouton-dore" type="submit">Je m’inscris&nbsp; <span aria-hidden="true">→</span></button>

                <fieldset>
                    <legend class="sur-titre">Je veux recevoir</legend>
                    <label class="interrupteur"><input type="checkbox" role="switch" name="listes[]" value="ciel-du-mois" checked> <span>Le ciel du mois</span></label>
                    <label class="interrupteur"><input type="checkbox" role="switch" name="listes[]" value="evenements" checked> <span>Les événements</span></label>
                    <label class="interrupteur"><input type="checkbox" role="switch" name="listes[]" value="enfants"> <span>Les activités enfants</span></label>
                </fieldset>

                <label class="interrupteur ciel-newsletter__consentement"><input type="checkbox" role="switch" name="consentement" required> <span>J’accepte de recevoir la lettre céleste. Désinscription en un clic, aucune publicité.</span></label>
            </form>
        </div>
    </section>
</template>
