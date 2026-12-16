<script setup>
import { ref, computed } from 'vue';
import Fenetre from '../components/Fenetre.vue';
import { telechargerDevis } from '../stores/documents.js';
import { api } from '../stores/api.js';

const niveaux = [
    { id: 'maternelle', icone: '☾', nom: 'Maternelle', age: '3 – 6 ans' },
    { id: 'elementaire', icone: '✦', nom: 'Élémentaire', age: '6 – 11 ans' },
    { id: 'college', icone: '✧', nom: 'Collège', age: '11 – 15 ans' },
    { id: 'lycee', icone: '☉', nom: 'Lycée', age: '15 – 18 ans' },
];

const filtreNiveau = ref('tous');

const cycles = [
    { id: 'maternelle', cycle: 'Cycle 1', icone: '☾', nom: 'Maternelle', meta: 'PS · MS · GS — 3 à 6 ans',
      visite: ['Petite Ourse cherche la Lune', 'Séance contée · 30 min'], atelier: ['Jour, nuit et ombres', 'Atelier sensoriel · 30 min'],
      programme: ['Explorer le monde', 'Se repérer dans le temps'], prix: '5 €' },
    { id: 'elementaire', cycle: 'Cycles 2 & 3', badge: 'Le plus demandé', icone: '✦', nom: 'Élémentaire', meta: 'CP → CM2 — 6 à 11 ans',
      visite: ['Le grand tour du Système solaire', 'Séance commentée · 45 min'], atelier: ['Fusée à eau ou cadran solaire', 'Atelier pratique · 45 min'],
      programme: ['Questionner le monde', 'Sciences & technologie'], prix: '6 €', vedette: true },
    { id: 'college', cycle: 'Cycles 3 & 4', badge: 'Pass Culture', icone: '✧', nom: 'Collège', meta: '6e → 3e — 11 à 15 ans',
      visite: ['Des étoiles aux galaxies', 'Séance immersive · 50 min'], atelier: ['Mesurer l’Univers', 'Atelier enquête · 60 min'],
      programme: ['Physique-chimie', 'SVT · Planète Terre'], prix: '7 €' },
    { id: 'lycee', cycle: 'Seconde → terminale', badge: 'Pass Culture', icone: '☉', nom: 'Lycée', meta: '15 à 18 ans',
      visite: ['Exoplanètes : d’autres mondes', 'Séance immersive · 60 min'], atelier: ['La lumière des étoiles', 'Atelier spectroscopie · 60 min'],
      programme: ['Enseignement scientifique', 'Physique'], prix: '8 €' },
];

const dossiers = [
    { niveau: 'Maternelle · Cycle 1', titre: 'Petite Ourse et la Lune', image: 'couverture du dossier maternelle, Petite Ourse sous la Lune',
      contenu: ['Album-guide illustré', 'Comptines du ciel', 'Jeux d’ombres'], meta: 'PDF · 16 pages · 4 Mo' },
    { niveau: 'Élémentaire · Cycles 2 & 3', titre: 'Le Système solaire en poche', image: 'couverture du dossier élémentaire, planètes alignées',
      contenu: ['Fiches élèves différenciées', 'Maquette à découper', 'Corrigés enseignant'], meta: 'PDF · 28 pages · 7 Mo' },
    { niveau: 'Collège · Cycles 3 & 4', titre: 'Enquête dans la Voie lactée', image: 'couverture du dossier collège, spirale de la Voie lactée',
      contenu: ['Activités d’investigation', 'Échelles et distances', 'Quiz corrigé'], meta: 'PDF · 32 pages · 8 Mo' },
    { niveau: 'Lycée', titre: 'La lumière des étoiles', image: 'couverture du dossier lycée, spectre lumineux d’une étoile',
      contenu: ['Fiches TP spectroscopie', 'Exoplanètes', 'Liens Enseignement scientifique'], meta: 'PDF · 36 pages · 9 Mo' },
];

const adaptations = [
    { num: 'I', titre: 'Séance sensorielle douce', texte: 'Lumière tamisée, son réduit, entrées et sorties libres. Pensée pour les élèves avec TSA ou hypersensibles.' },
    { num: 'II', titre: 'Planètes à toucher', texte: 'Maquettes tactiles, reliefs et cartes du ciel en braille à manipuler pendant la séance.' },
    { num: 'III', titre: 'Audiodescription', texte: 'Casques de narration détaillée et boucle magnétique pour les appareils auditifs.' },
    { num: 'IV', titre: 'Interprète en LSF', texte: 'Séance traduite en langue des signes, sur demande trois semaines avant la visite.' },
    { num: 'V', titre: 'Accès fauteuil', texte: 'Six emplacements réservés sous le dôme, rampe, ascenseur et toilettes adaptées.' },
    { num: 'VI', titre: 'Supports FALC & pictos', texte: 'Dossiers en Facile à lire et à comprendre et déroulé visuel de la journée.' },
];

const partenaires = ['Académie de Lyon', 'Pass Culture', 'Ville de Lyon', 'Observatoire partenaire', 'Réseau Canopé', 'Association d’astronomie'];

/* Formulaire de devis */
const niveauClasse = ref('elementaire');
const formule = ref('seance-atelier');
const piqueNique = ref(false);
const eleves = ref(28);
const accompagnateurs = ref(3);
const besoins = ref({ handicap: true, passCulture: false, bonCommande: true });

const gratuits = computed(() => Math.min(accompagnateurs.value, Math.floor(eleves.value / 8)));
const montantSeance = computed(() => eleves.value * 6);
const avecAtelier = computed(() => formule.value !== 'seance');
const montantAtelier = computed(() => (avecAtelier.value ? eleves.value * 4 : 0));
const montantAccompagnateurs = computed(() => (accompagnateurs.value - gratuits.value) * 6);
const total = computed(() => montantSeance.value + montantAtelier.value + montantAccompagnateurs.value);
const parEleve = computed(() => (eleves.value ? Math.round(total.value / eleves.value) : 0));

/* Envoi : pas de serveur, on prépare un devis téléchargeable et on confirme */
const devis = ref(null);
const formulaire = ref(null);
const envoiDevis = ref(false);
const erreurDevis = ref('');
async function envoyerDevis() {
    const f = new FormData(formulaire.value);
    const champs = {};
    for (const [cle, valeur] of f) if (typeof valeur === 'string') champs[cle.replace('[]', '')] = cle.endsWith('[]') ? [...(champs[cle.replace('[]', '')] || []), valeur] : valeur;
    envoiDevis.value = true;
    erreurDevis.value = '';
    const r = await api('/devis', { methode: 'POST', corps: { ...champs, eleves: eleves.value, accompagnateurs: accompagnateurs.value, formule: formule.value, rgpd: !!champs.rgpd, besoins: besoins.value } });
    envoiDevis.value = false;
    if (r.erreur) { erreurDevis.value = r.erreur; return; }
    const [prenom, ...reste] = String(champs.nom || '').trim().split(/\s+/);
    devis.value = { ...r.devis, etablissement: champs.etablissement, prenom, nom: reste.join(' '), email: champs.email, date: (champs.dates || [])[0] };
}
function fermerDevis() {
    devis.value = null;
    formulaire.value?.reset();
}

function modifier(valeur, pas, min) {
    valeur.value = Math.max(min, (Number(valeur.value) || 0) + pas);
}
</script>

<template>
    <section class="ens-entete" aria-labelledby="titre-page">
        <nav class="fil-ariane visuellement-cache" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li aria-current="page">Enseignants et groupes scolaires</li>
            </ol>
        </nav>

        <h1 id="titre-page" class="ens-entete__titre"><span>Enseignants &amp;</span> <span>Groupes Scolaires</span></h1>
        <p class="ens-entete__intro"><span>Séances sous le dôme, ateliers et dossiers pédagogiques pensés pour chaque cycle,</span> <span>de la petite section à la terminale. Embarquez votre classe pour un voyage qui fait grandir.</span></p>

        <nav class="ens-niveaux" aria-label="Accès rapide par niveau">
            <ul>
                <li v-for="n in niveaux" :key="n.id">
                    <a :href="'#cycle-' + n.id"><span class="ens-niveaux__icone" aria-hidden="true">{{ n.icone }}</span> {{ n.nom }} <small>{{ n.age }}</small></a>
                </li>
            </ul>
        </nav>

        <p class="ens-entete__repere ens-entete__repere--gauche"><span aria-hidden="true">✎</span> Sorties scolaires<br>Du lundi au vendredi · 9 h – 16 h 30</p>
        <div class="ens-entete__actions">
            <a class="bouton-dore" href="#devis">Demander un devis <span aria-hidden="true">→</span></a>
            <a class="bouton-contour" href="#dossiers">Télécharger les dossiers</a>
        </div>
        <p class="ens-entete__repere ens-entete__repere--droite"><span aria-hidden="true">✦</span> Conforme aux programmes<br>De la maternelle au lycée</p>
    </section>

    <section class="ens-presentation" aria-labelledby="titre-presentation">
        <img class="ens-decor" src="/images/enseignants/decor-presentation.svg" alt="" aria-hidden="true">
        <img class="ens-presentation__aureole" src="/images/enseignants/aureole.svg" alt="" aria-hidden="true">

        <div class="ens-presentation__titre">
            <p class="ens-sur"><span aria-hidden="true">✦</span>&nbsp; Escale 01 · La sortie scolaire</p>
            <h2 id="titre-presentation">Une classe entière sous les étoiles</h2>
            <p>De la petite section à la terminale, le Dôme Uranie accueille les groupes scolaires pour une sortie à la fois scientifique, sensible et ludique.</p>
        </div>
        <p class="ens-presentation__texte">Chaque visite est préparée avec vous : une séance immersive sous le dôme à 360°, un atelier pratique en petits groupes et un dossier pédagogique pour prolonger le voyage en classe. Notre équipe de médiateurs adapte le vocabulaire, le rythme et les activités à l’âge de vos élèves.</p>

        <ol class="ens-atouts">
            <li><span class="ens-atouts__num" aria-hidden="true">I</span><h3>Apprendre en levant les yeux</h3><p>Le ciel réel du jour projeté sous le dôme, commenté en direct.</p></li>
            <li><span class="ens-atouts__num" aria-hidden="true">II</span><h3>Manipuler, tester, comprendre</h3><p>Ateliers fusées, cadrans solaires, maquettes du Système solaire.</p></li>
            <li><span class="ens-atouts__num" aria-hidden="true">III</span><h3>Repartir avec un carnet de bord</h3><p>Fiches élèves et pistes d’activités pour la suite en classe.</p></li>
        </ol>

        <div class="image-a-integrer ens-presentation__classe" role="img" aria-label="Élèves de primaire allongés dans les fauteuils, visages éclairés par la voûte étoilée, médiatrice au pupitre"><span aria-hidden="true">◌&nbsp; IMAGE · Élèves de primaire allongés dans les fauteuils, visages éclairés par la voûte étoilée, médiatrice au pupitre</span></div>
        <div class="image-a-integrer ens-presentation__atelier" role="img" aria-label="Gros plan de mains d’enfants qui assemblent une maquette de fusée"><span aria-hidden="true">◌&nbsp; IMAGE · Gros plan de mains d’enfants qui assemblent une maquette de fusée</span></div>

        <aside class="ens-cartouche" aria-label="Prochaine session">
            <p class="ens-cartouche__sur"><span aria-hidden="true">✎</span>&nbsp; Prochaine session</p>
            <p class="ens-cartouche__titre">Rentrée de janvier</p>
            <p>Créneaux ouverts dès lundi.</p>
        </aside>

        <ul class="ens-chiffres">
            <li><strong>4</strong> cycles couverts, de la maternelle au lycée</li>
            <li class="ens-chiffres__sep" aria-hidden="true">✦</li>
            <li><strong>35</strong> élèves maximum par séance sous le dôme</li>
            <li class="ens-chiffres__sep" aria-hidden="true">✦</li>
            <li><strong>1 / 8</strong> accompagnateur gratuit pour 8 élèves</li>
            <li class="ens-chiffres__sep" aria-hidden="true">✦</li>
            <li><strong>J – 21</strong> réservation conseillée trois semaines avant</li>
        </ul>
    </section>

    <section class="ens-offres" aria-labelledby="titre-offres">
        <div class="ens-voile ens-voile--violet" aria-hidden="true"></div>
        <img class="ens-decor" src="/images/enseignants/decor-offres.svg" alt="" aria-hidden="true">

        <p class="ens-sur ens-centre ens-offres__sur"><span aria-hidden="true">✦</span>&nbsp;&nbsp; Escale 02 · Nos offres par cycle &nbsp;&nbsp;<span aria-hidden="true">✦</span></p>
        <h2 id="titre-offres" class="ens-centre ens-offres__titre">À chaque âge, son voyage</h2>
        <p class="ens-offres__intro">Choisissez le niveau de votre classe : nous vous conseillons la séance et l’atelier les plus adaptés, en lien avec les programmes de l’Éducation nationale.</p>

        <div class="filtres ens-offres__filtres" role="group" aria-label="Filtrer par niveau">
            <button type="button" :aria-pressed="filtreNiveau === 'tous'" @click="filtreNiveau = 'tous'">Tous les niveaux</button>
            <button v-for="n in niveaux" :key="n.id" type="button" :aria-pressed="filtreNiveau === n.id" @click="filtreNiveau = n.id">{{ n.nom }}</button>
        </div>

        <img class="ens-offres__ligne" src="/images/enseignants/ligne-constellation.svg" alt="" aria-hidden="true">

        <ul class="ens-cycles">
            <li v-for="(c, i) in cycles" :key="c.id" :id="'cycle-' + c.id" class="ens-cycle" :class="{ 'ens-cycle--vedette': c.vedette, 'ens-cycle--estompe': filtreNiveau !== 'tous' && filtreNiveau !== c.id }" :style="{ '--i': i }">
                <p class="ens-cycle__etape">{{ c.cycle }}</p>
                <img class="ens-cycle__etoile" src="/images/enseignants/etoile-cycle.svg" alt="" aria-hidden="true">
                <div class="ens-cycle__carte">
                    <p v-if="c.badge" class="ens-cycle__badge">{{ c.badge }}</p>
                    <span class="ens-cycle__icone" aria-hidden="true">{{ c.icone }}</span>
                    <h3>{{ c.nom }}</h3>
                    <p class="ens-cycle__meta">{{ c.meta }}</p>
                    <dl>
                        <div><dt><span aria-hidden="true">☾</span>&nbsp; Visite conseillée</dt><dd><strong>{{ c.visite[0] }}</strong> {{ c.visite[1] }}</dd></div>
                        <div><dt><span aria-hidden="true">✎</span>&nbsp; Atelier associé</dt><dd><strong>{{ c.atelier[0] }}</strong> {{ c.atelier[1] }}</dd></div>
                        <div><dt>Au programme</dt><dd><ul class="ens-tags"><li v-for="t in c.programme" :key="t">{{ t }}</li></ul></dd></div>
                    </dl>
                    <p class="ens-cycle__prix"><strong>{{ c.prix }}</strong> / élève</p>
                    <a class="bouton-contour" href="#devis">Réserver ce parcours<span class="visuellement-cache"> · {{ c.nom }}</span></a>
                </div>
            </li>
        </ul>

        <p class="ens-offres__note">Toutes les formules se combinent en demi-journée (séance + atelier) ou en journée complète avec pique-nique sur place. Gratuité : 1 accompagnateur pour 8 élèves en maternelle, 1 pour 12 au-delà.</p>
    </section>

    <section id="dossiers" class="ens-dossiers" aria-labelledby="titre-dossiers">
        <img class="ens-decor" src="/images/enseignants/decor-dossiers.svg" alt="" aria-hidden="true">

        <p class="ens-sur ens-dossiers__sur"><span aria-hidden="true">✦</span>&nbsp; Escale 03 · Dossiers pédagogiques</p>
        <h2 id="titre-dossiers" class="ens-dossiers__titre">Préparer le voyage en classe</h2>
        <p class="ens-dossiers__intro">Des dossiers gratuits, rédigés avec des enseignants, pour préparer la visite, la vivre et la prolonger. Choisissez simplement le niveau de votre classe.</p>

        <h3 class="ens-sur ens-dossiers__sous-titre ens-dossiers__sous-titre--etapes">Comment les utiliser</h3>
        <ol class="ens-usages">
            <li><span class="ens-usages__num" aria-hidden="true">I</span><h4>Avant la visite</h4><p>Éveiller la curiosité : questions-énigmes, mots du ciel, carte du trajet.</p></li>
            <li><span class="ens-usages__num" aria-hidden="true">II</span><h4>Pendant la visite</h4><p>Observer et noter dans le carnet d’explorateur, sous le dôme et en atelier.</p></li>
            <li><span class="ens-usages__num" aria-hidden="true">III</span><h4>Après la visite</h4><p>Prolonger en classe : expériences simples, frise et quiz de fin de voyage.</p></li>
        </ol>
        <span class="ens-usages__fleche ens-usages__fleche--1" aria-hidden="true">→</span>
        <span class="ens-usages__fleche ens-usages__fleche--2" aria-hidden="true">→</span>

        <h3 class="ens-sur ens-dossiers__sous-titre ens-dossiers__sous-titre--niveaux">Choisissez le dossier de votre niveau</h3>
        <ul class="ens-dossiers__liste">
            <li v-for="d in dossiers" :key="d.titre" class="ens-dossier">
                <div class="image-a-integrer ens-dossier__couverture" aria-hidden="true"><span>◌&nbsp; IMAGE · {{ d.image }}</span></div>
                <p class="ens-dossier__niveau">{{ d.niveau }}</p>
                <h4>{{ d.titre }}</h4>
                <ul class="ens-dossier__contenu"><li v-for="x in d.contenu" :key="x"><span aria-hidden="true">✦</span>&nbsp; {{ x }}</li></ul>
                <p class="ens-dossier__meta">{{ d.meta }}</p>
                <a class="bouton-dore" href="#" download>Télécharger le PDF<span class="visuellement-cache"> « {{ d.titre }} »</span> <span aria-hidden="true">&nbsp;↓</span></a>
                <a class="ens-dossier__apercu" href="#">Voir un aperçu<span class="visuellement-cache"> de « {{ d.titre }} »</span> <span aria-hidden="true">&nbsp;→</span></a>
            </li>
        </ul>

        <div class="ens-encart ens-encart--guide">
            <p class="ens-encart__sur">Pour tous les niveaux</p>
            <h4>Guide de l’accompagnateur</h4>
            <p class="ens-encart__texte">Déroulé de la journée, règles sous le dôme et liste à cocher pour la sortie.</p>
            <a class="bouton-contour" href="#" download>Télécharger<span class="visuellement-cache"> le guide de l’accompagnateur</span> <span aria-hidden="true">&nbsp;↓</span></a>
            <a class="ens-encart__zip" href="#" download><span aria-hidden="true">✦</span>&nbsp; Tous les dossiers en un seul fichier (.zip · 30 Mo)</a>
        </div>
        <div class="ens-encart ens-encart--mesure">
            <p class="ens-encart__sur"><span aria-hidden="true">✎</span>&nbsp; Sur mesure</p>
            <h4>Préparer la visite avec un médiateur</h4>
            <p class="ens-encart__texte">Rendez-vous de 20 minutes en visio ou par téléphone pour adapter les contenus à votre projet.</p>
            <a class="bouton-contour" href="/contact">Prendre rendez-vous</a>
        </div>

        <p class="ens-dossiers__note">Les dossiers sont mis à jour pour la rentrée 2026 et respectent les programmes de l’Éducation nationale.</p>
    </section>

    <section class="ens-adaptees" aria-labelledby="titre-adaptees">
        <div class="ens-voile ens-voile--sarcelle" aria-hidden="true"></div>
        <img class="ens-decor" src="/images/enseignants/decor-adaptees.svg" alt="" aria-hidden="true">

        <p class="ens-sur ens-centre ens-adaptees__sur"><span aria-hidden="true">✦</span>&nbsp;&nbsp; Escale 04 · Séances adaptées &nbsp;&nbsp;<span aria-hidden="true">✦</span></p>
        <h2 id="titre-adaptees" class="ens-centre ens-adaptees__titre">Le ciel appartient à tous</h2>
        <p class="ens-adaptees__intro">Classes ULIS, IME, élèves en situation de handicap ou à besoins particuliers : nous adaptons la séance, le lieu et les supports pour que chacun voyage à son rythme.</p>

        <img class="ens-adaptees__aureole" src="/images/enseignants/aureole.svg" alt="" aria-hidden="true">
        <div class="image-a-integrer ens-adaptees__image" role="img" aria-label="Élève en fauteuil et camarades sous le dôme, lumière douce, médiatrice qui leur tend une planète en relief"><span aria-hidden="true">◌&nbsp; IMAGE · Élève en fauteuil et camarades sous le dôme, lumière douce, médiatrice qui leur tend une planète en relief</span></div>

        <ol class="ens-adaptations">
            <li v-for="(a, i) in adaptations" :key="a.num" :class="i < 3 ? 'ens-adaptation--gauche' : 'ens-adaptation--droite'" :style="{ '--rang': i % 3 }">
                <span class="ens-adaptation__num" aria-hidden="true">{{ a.num }}</span>
                <h3>{{ a.titre }}</h3>
                <p>{{ a.texte }}</p>
            </li>
        </ol>

        <h3 class="ens-sur ens-centre ens-adaptees__deroule">Comment ça se passe</h3>
        <ol class="ens-etapes">
            <li><span class="ens-etapes__num" aria-hidden="true">01</span><h4>On en parle</h4><p>Vous décrivez votre groupe et ses besoins à notre référente accessibilité.</p></li>
            <li><span class="ens-etapes__num" aria-hidden="true">02</span><h4>On repère les lieux</h4><p>Visite de repérage gratuite pour l’enseignant·e et les AESH, avant le jour J.</p></li>
            <li><span class="ens-etapes__num" aria-hidden="true">03</span><h4>On voyage ensemble</h4><p>Séance adaptée en groupe réduit, 12 élèves maximum, durée modulable.</p></li>
        </ol>

        <div class="ens-referente">
            <p class="ens-referente__sur">Référente accessibilité</p>
            <p class="ens-referente__contact"><a href="mailto:accessibilite@dome-uranie.fr">accessibilite@dome-uranie.fr</a>&nbsp; · &nbsp;<a href="tel:+33400000000">04 00 00 00 00</a></p>
            <a class="bouton-dore" href="#devis">Demander une séance adaptée <span aria-hidden="true">&nbsp;→</span></a>
        </div>
    </section>

    <section id="devis" class="ens-devis" aria-labelledby="titre-devis">
        <img class="ens-decor" src="/images/enseignants/decor-devis.svg" alt="" aria-hidden="true">

        <div class="ens-devis__titre">
            <p class="ens-sur"><span aria-hidden="true">✦</span>&nbsp; Escale 05 · Réservation &amp; devis</p>
            <h2 id="titre-devis">Embarquez votre classe</h2>
            <p>Remplissez le carnet de bord : nous vous répondons sous 48 h ouvrées avec un devis définitif et les créneaux disponibles.</p>
        </div>

        <form ref="formulaire" class="ens-formulaire" method="post" @submit.prevent="envoyerDevis">
            <fieldset>
                <legend><span aria-hidden="true">I</span> L’établissement</legend>
                <div class="ens-ligne">
                    <div class="champ"><label for="devis-etablissement">Nom de l’établissement *</label><input id="devis-etablissement" name="etablissement" type="text" placeholder="École Jules-Verne" required></div>
                    <div class="champ"><label for="devis-type">Type d’établissement *</label>
                        <select id="devis-type" name="type_etablissement" required>
                            <option>École élémentaire publique</option>
                            <option>École élémentaire privée</option>
                            <option>École maternelle</option>
                            <option>Collège</option>
                            <option>Lycée</option>
                            <option>Établissement spécialisé (IME, ULIS…)</option>
                        </select>
                    </div>
                </div>
                <div class="ens-ligne ens-ligne--trois">
                    <div class="champ"><label for="devis-ville">Ville *</label><input id="devis-ville" name="ville" type="text" autocomplete="address-level2" placeholder="Lyon" required></div>
                    <div class="champ"><label for="devis-cp">Code postal *</label><input id="devis-cp" name="code_postal" type="text" autocomplete="postal-code" inputmode="numeric" placeholder="69003" required></div>
                    <div class="champ"><label for="devis-uai">Numéro UAI (facultatif)</label><input id="devis-uai" name="uai" type="text" placeholder="0690000X"></div>
                </div>
            </fieldset>

            <fieldset>
                <legend><span aria-hidden="true">II</span> L’enseignant·e référent·e</legend>
                <div class="ens-ligne">
                    <div class="champ"><label for="devis-nom">Nom et prénom *</label><input id="devis-nom" name="nom" type="text" autocomplete="name" placeholder="Claire Martin" required></div>
                    <div class="champ"><label for="devis-discipline">Discipline / niveau</label><input id="devis-discipline" name="discipline" type="text" placeholder="Professeure des écoles · CM1"></div>
                </div>
                <div class="ens-ligne">
                    <div class="champ"><label for="devis-email">E-mail académique *</label><input id="devis-email" name="email" type="email" autocomplete="email" placeholder="prenom.nom@ac-lyon.fr" required></div>
                    <div class="champ"><label for="devis-telephone">Téléphone *</label><input id="devis-telephone" name="telephone" type="tel" autocomplete="tel" placeholder="06 00 00 00 00" required></div>
                </div>
            </fieldset>

            <fieldset>
                <legend><span aria-hidden="true">III</span> La classe</legend>
                <fieldset class="ens-choix">
                    <legend>Niveau de la classe *</legend>
                    <div class="filtres">
                        <label v-for="n in niveaux" :key="n.id"><input v-model="niveauClasse" type="radio" name="niveau" :value="n.id" required> {{ n.nom }}</label>
                    </div>
                </fieldset>
                <div class="ens-effectifs">
                    <div class="ens-quantite" role="group" aria-labelledby="devis-eleves-label">
                        <span id="devis-eleves-label" class="ens-quantite__libelle">Nombre d’élèves *</span>
                        <button type="button" class="ens-quantite__moins" aria-label="Diminuer le nombre d’élèves" @click="modifier(eleves, -1, 1)">−</button>
                        <input v-model.number="eleves" type="number" name="eleves" min="1" aria-labelledby="devis-eleves-label" required>
                        <button type="button" class="ens-quantite__plus" aria-label="Augmenter le nombre d’élèves" @click="modifier(eleves, 1, 1)">+</button>
                    </div>
                    <div class="ens-quantite ens-quantite--accompagnateurs" role="group" aria-labelledby="devis-accompagnateurs-label">
                        <span id="devis-accompagnateurs-label" class="ens-quantite__libelle">Accompagnateurs</span>
                        <button type="button" class="ens-quantite__moins" aria-label="Diminuer le nombre d’accompagnateurs" @click="modifier(accompagnateurs, -1, 0)">−</button>
                        <input v-model.number="accompagnateurs" type="number" name="accompagnateurs" min="0" aria-labelledby="devis-accompagnateurs-label">
                        <button type="button" class="ens-quantite__plus" aria-label="Augmenter le nombre d’accompagnateurs" @click="modifier(accompagnateurs, 1, 0)">+</button>
                    </div>
                    <small class="ens-effectifs__gratuits" aria-live="polite">dont {{ gratuits }} gratuit{{ gratuits > 1 ? 's' : '' }}</small>
                </div>
            </fieldset>

            <fieldset>
                <legend><span aria-hidden="true">IV</span> La visite</legend>
                <fieldset class="ens-choix">
                    <legend>Formule souhaitée *</legend>
                    <div class="filtres">
                        <label><input v-model="formule" type="radio" name="formule" value="seance" required> Séance sous le dôme</label>
                        <label><input v-model="formule" type="radio" name="formule" value="seance-atelier"> Séance + atelier</label>
                        <label><input v-model="formule" type="radio" name="formule" value="journee"> Journée complète</label>
                        <label><input v-model="piqueNique" type="checkbox" name="pique_nique"> Pique-nique sur place</label>
                    </div>
                </fieldset>
                <fieldset class="ens-choix">
                    <legend>Vos dates préférées (3 choix)</legend>
                    <div class="ens-ligne ens-ligne--trois">
                        <div class="champ"><label for="devis-date-1">1er choix</label><select id="devis-date-1" name="dates[]"><option>Mar. 12 janv. · matin</option><option>Mar. 12 janv. · après-midi</option><option>Jeu. 14 janv. · matin</option></select></div>
                        <div class="champ"><label for="devis-date-2">2e choix</label><select id="devis-date-2" name="dates[]"><option>Jeu. 14 janv. · matin</option><option>Jeu. 14 janv. · après-midi</option><option>Mar. 19 janv. · matin</option></select></div>
                        <div class="champ"><label for="devis-date-3">3e choix</label><select id="devis-date-3" name="dates[]"><option>Mar. 19 janv. · après-midi</option><option>Jeu. 21 janv. · matin</option><option>Jeu. 21 janv. · après-midi</option></select></div>
                    </div>
                </fieldset>
            </fieldset>

            <fieldset>
                <legend><span aria-hidden="true">V</span> Besoins particuliers</legend>
                <label class="ens-option"><input v-model="besoins.handicap" type="checkbox" role="switch" name="handicap"><span class="ens-option__titre">Élèves en situation de handicap</span><span class="ens-option__aide">Nous vous recontactons pour préparer une séance adaptée.</span></label>
                <label class="ens-option"><input v-model="besoins.passCulture" type="checkbox" role="switch" name="pass_culture"><span class="ens-option__titre">Financement Pass Culture (part collective)</span><span class="ens-option__aide">Offre publiée sur ADAGE pour les classes de la 6e à la terminale.</span></label>
                <label class="ens-option"><input v-model="besoins.bonCommande" type="checkbox" role="switch" name="bon_commande"><span class="ens-option__titre">Besoin d’un bon de commande ou d’un mandat administratif</span><span class="ens-option__aide">Le devis PDF peut être joint à votre demande de paiement.</span></label>
                <div class="champ"><label for="devis-projet">Votre projet de classe (facultatif)</label><textarea id="devis-projet" name="projet" rows="1" placeholder="Nous travaillons sur le Système solaire ce trimestre, une élève est malvoyante…"></textarea></div>
            </fieldset>

            <div class="ens-envoi">
                <label class="ens-option ens-option--rgpd"><input type="checkbox" role="switch" name="rgpd" required><span class="ens-option__titre">J’accepte que mes données servent à traiter ma demande (RGPD).</span></label>
                <p v-if="erreurDevis" class="champ__erreur" role="alert">{{ erreurDevis }}</p>
                <button class="bouton-dore" type="submit" :disabled="envoiDevis">{{ envoiDevis ? 'Envoi…' : 'Envoyer ma demande de devis' }} <span v-if="!envoiDevis" aria-hidden="true">&nbsp;→</span></button>
                <p class="ens-envoi__note">* Champs obligatoires</p>
            </div>
        </form>

        <aside class="ens-estimatif" aria-labelledby="titre-devis-estimatif">
            <span class="ens-estimatif__lune" aria-hidden="true">☾</span>
            <p class="ens-estimatif__sur">Devis estimatif</p>
            <h3 id="titre-devis-estimatif">Votre voyage en chiffres</h3>
            <dl>
                <div><dt>Séance sous le dôme <small>{{ eleves }} élèves × 6 €</small></dt><dd>{{ montantSeance }} €</dd></div>
                <div v-if="avecAtelier"><dt>Atelier fusée à eau <small>{{ eleves }} élèves × 4 €</small></dt><dd>{{ montantAtelier }} €</dd></div>
                <div><dt>Accompagnateurs <small>{{ accompagnateurs }} adulte{{ accompagnateurs > 1 ? 's' : '' }} · {{ gratuits === accompagnateurs ? (accompagnateurs > 1 ? 'gratuits' : 'gratuit') : gratuits + ' gratuit' + (gratuits > 1 ? 's' : '') }}</small></dt><dd>{{ montantAccompagnateurs }} €</dd></div>
                <div><dt>Dossier pédagogique <small>PDF · inclus</small></dt><dd>0 €</dd></div>
            </dl>
            <p class="ens-estimatif__total">Total TTC estimé <strong>{{ total }} €</strong></p>
            <p class="ens-estimatif__note">Soit {{ parEleve }} € par élève · devis définitif envoyé sous 48 h ouvrées.</p>
            <div class="ens-estimatif__paiement">
                <h4>Paiement accepté</h4>
                <ul>
                    <li><span aria-hidden="true">✦</span>&nbsp; Bon de commande · mandat administratif</li>
                    <li><span aria-hidden="true">✦</span>&nbsp; Pass Culture · part collective (ADAGE)</li>
                    <li><span aria-hidden="true">✦</span>&nbsp; Virement · chèque · carte bancaire</li>
                </ul>
            </div>
            <a class="bouton-contour" href="#" download>Télécharger le devis (PDF)</a>
        </aside>
    </section>

    <section class="ens-temoignages" aria-labelledby="titre-temoignages">
        <img class="ens-decor" src="/images/enseignants/decor-temoignages.svg" alt="" aria-hidden="true">

        <p class="ens-sur ens-temoignages__sur"><span aria-hidden="true">✦</span>&nbsp; Escale 06 · Carnet de voyage</p>
        <h2 id="titre-temoignages" class="ens-temoignages__titre">Ils ont déjà embarqué</h2>

        <div class="ens-carrousel" role="region" aria-roledescription="carrousel" aria-label="Témoignages">
            <figure class="ens-temoignage ens-temoignage--vedette">
                <span class="ens-temoignage__guillemet" aria-hidden="true">“</span>
                <blockquote><p>Mes CE2 parlent encore des anneaux de Saturne trois mois après. Le dossier pédagogique nous a permis de préparer la sortie en amont, et l’atelier fusée à eau a été le meilleur moment de l’année.</p></blockquote>
                <figcaption>
                    <span class="ens-portrait" role="img" aria-label="Portrait de Claire M."></span>
                    <strong>Claire M.</strong>
                    <span class="ens-temoignage__role">Professeure des écoles · CE2 · Lyon 3e</span>
                    <span class="ens-temoignage__note" aria-hidden="true">★ ★ ★ ★ ★</span><span class="visuellement-cache">Note : 5 sur 5</span>
                </figcaption>
            </figure>
            <figure class="ens-temoignage ens-temoignage--karim">
                <span class="ens-temoignage__guillemet" aria-hidden="true">“</span>
                <blockquote><p>La séance sensorielle douce a été pensée avec nous. Pour mes élèves d’ULIS, c’était leur première sortie culturelle sans stress.</p></blockquote>
                <figcaption><span class="ens-portrait" role="img" aria-label="Portrait de Karim B."></span> <strong>Karim B.</strong> <span class="ens-temoignage__role">Coordonnateur ULIS · Collège</span></figcaption>
            </figure>
            <figure class="ens-temoignage ens-temoignage--sophie">
                <span class="ens-temoignage__guillemet" aria-hidden="true">“</span>
                <blockquote><p>Le TP spectroscopie colle parfaitement au programme d’Enseignement scientifique. Financement Pass Culture réglé en deux clics via ADAGE.</p></blockquote>
                <figcaption><span class="ens-portrait" role="img" aria-label="Portrait de Sophie L."></span> <strong>Sophie L.</strong> <span class="ens-temoignage__role">Professeure de physique · Lycée</span></figcaption>
            </figure>

            <div class="ens-carrousel__nav">
                <button type="button" class="ens-carrousel__precedent" aria-label="Témoignage précédent">←</button>
                <button type="button" class="ens-carrousel__suivant" aria-label="Témoignage suivant">→</button>
                <span class="ens-carrousel__points" aria-hidden="true"><i class="est-actif"></i><i></i><i></i><i></i></span>
            </div>
            <p class="ens-carrousel__compteur" aria-live="polite">01 / 08 témoignages</p>
        </div>

        <section class="ens-partenaires" aria-labelledby="titre-partenaires">
            <img class="ens-partenaires__frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
            <h3 id="titre-partenaires" class="ens-sur ens-centre ens-partenaires__titre">Ils nous font confiance</h3>
            <ul>
                <li v-for="(p, i) in partenaires" :key="p" :style="{ '--i': i }">
                    <span class="image-a-integrer ens-partenaires__logo" role="img" :aria-label="'Logo ' + p"></span>
                    <span class="ens-partenaires__nom">{{ p }}</span>
                </li>
            </ul>
            <p class="ens-partenaires__note">Logos à remplacer par les partenaires réels (formats PNG/SVG en clair).</p>
        </section>
    </section>
    <Fenetre :ouvert="!!devis" variante="arche" etiquette="Demande de devis envoyée" @fermer="fermerDevis">
        <div class="bravo__ciel" aria-hidden="true">
            <span v-for="n in 9" :key="n" class="bravo__scintille" :style="{ '--n': n }">✦</span>
        </div>
        <h2 class="fenetre__titre bravo__titre">Cap sur les étoiles !</h2>
        <p class="bravo__texte">Votre demande n° {{ devis?.numero }} pour {{ devis?.etablissement }} est bien partie. Notre équipe pédagogique vous répond sous 48 h ouvrées à {{ devis?.email }}.</p>
        <button class="bouton-dore fenetre__action" type="button" @click="telechargerDevis(devis)">Télécharger le devis (PDF)&nbsp; <span aria-hidden="true">↓</span></button>
        <button class="bouton-contour fenetre__action" type="button" @click="fermerDevis">Retour à la page</button>
    </Fenetre>
</template>
