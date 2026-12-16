<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { locale } from '../composables/useLangue';
import { panier, ajouterBillets, annoncer, appliquerCode } from '../stores/panier.js';
import SEANCES from '../data/seances.json';

const etapes = [
    { num: 'I', libelle: 'Choisir', cible: '#etape-choisir' },
    { num: 'II', libelle: 'Date & horaire', cible: '#etape-date' },
    { num: 'III', libelle: 'Billets', cible: '#etape-billets' },
    { num: 'IV', libelle: 'Coordonnées & paiement', cible: '#etape-paiement' },
];

const offres = [
    { valeur: 'seance', glyphe: '☾', titre: 'Séance sous le dôme', texte: 'Voyages immersifs à 360°, du tout-petit à l’adulte.', prix: 'Dès 6 €' },
    { valeur: 'atelier', glyphe: '✦', titre: 'Atelier', texte: 'Fusée à eau, astrophotographie, cadran solaire…', prix: 'Dès 9 €' },
    { valeur: 'activite', glyphe: '✧', titre: 'Activité', texte: 'Escape game, observation au télescope, jeux de piste.', prix: 'Dès 10 €' },
    { valeur: 'evenement', glyphe: '✶', titre: 'Événement', texte: 'Nuits des étoiles filantes, éclipses, soirées musicales.', prix: 'Dès 10 €' },
];
const offre = ref('seance');

const publics = [['famille', 'En famille'], ['amis', 'Entre amis'], ['ecole', 'École'], ['ado', 'Ado'], ['passionne', 'Passionné·e']];
const ages = [['tous', 'Tous les âges'], ['20m-2', '20 mois – 2 ans'], ['3-5', '3 – 5 ans'], ['6-8', '6 – 8 ans'], ['9-12', '9 – 12 ans'], ['12-17', '12 – 17 ans'], ['adulte', 'Adulte']];
const quands = [['aujourdhui', 'Aujourd’hui'], ['week-end', 'Ce week-end'], ['semaine', 'Cette semaine'], ['mois', 'Ce mois-ci'], ['date', 'Choisir une date…']];
const public_ = ref('famille');
const agesChoisis = ref(['6-8', 'adulte']);
const quand = ref('week-end');

const journees = [
    { id: '19', titre: 'Samedi 19 décembre', resume: '4 résultats · Famille · 6 – 8 ans', titreTop: 900, seances: [
        { id: 'premieres-etoiles', heure: '10 h 30', titre: 'Premières étoiles', meta: '30 min  ·  20 mois – 2 ans  ·  Séance tout-petits', places: '8 places restantes', prix: '6 €' },
        { id: 'atelier-fusee', heure: '14 h 00', titre: 'Atelier fusée à eau', meta: '2 h  ·  6 – 12 ans  ·  Atelier parents-enfants', places: '4 places restantes', prix: '14 €' },
        { id: 'grand-plongeon', heure: '15 h 00', titre: 'Le grand plongeon', meta: '45 min  ·  Dès 8 ans  ·  Séance immersive', places: '18 places restantes', prix: '6 €' },
        { id: 'geminides', heure: '19 h 00', titre: 'Nuit des Géminides', meta: '3 h  ·  Dès 8 ans  ·  Événement céleste', places: '20 places restantes', prix: '10 €', nouveau: true },
    ] },
    { id: '20', titre: 'Dimanche 20 décembre', resume: '2 résultats', titreTop: 1556, seances: [
        { id: 'pirates', heure: '14 h 30', titre: 'Pirates de la Voie lactée', meta: '50 min  ·  Dès 6 ans  ·  Séance immersive', places: '26 places restantes', prix: '6 €' },
        { id: 'escape', heure: '17 h 00', titre: 'Escape game spatial', meta: '60 min  ·  Dès 12 ans  ·  Activité · 4 à 6 joueurs', places: '2 créneaux restants', prix: '25 €' },
    ] },
];
/* Sélection en cours : vide au départ. Chaque séance choisie garde sa date, son créneau et ses quantités. */
const ajoutes = ref([]);
const selection = reactive({});
const toutesSeances = journees.flatMap((j) => j.seances.map((s) => ({ ...s, jour: j.titre, numeroJour: Number(j.id) })));
const seance = (id) => toutesSeances.find((x) => x.id === id);
const tarifsDe = (id) => SEANCES.find((x) => x.id === id)?.tarifs ?? {};
const valeurHeure = (h) => h.replace(' h ', ':');
function basculerPanier(id) {
    const i = ajoutes.value.indexOf(id);
    if (i === -1) {
        const s = seance(id);
        ajoutes.value.push(id);
        selection[id] = { jour: s.numeroJour, creneau: valeurHeure(s.heure), quantites: Object.fromEntries(Object.keys(tarifsDe(id)).map((l) => [l, 0])) };
        activiteAProgrammer.value = id;
    } else {
        ajoutes.value.splice(i, 1);
        delete selection[id];
        if (activiteAProgrammer.value === id) activiteAProgrammer.value = ajoutes.value[0] ?? null;
    }
}

/* Étape II */
const activiteAProgrammer = ref(null);
const active = computed(() => (activiteAProgrammer.value ? selection[activiteAProgrammer.value] : null));
const seanceActive = computed(() => (activiteAProgrammer.value ? seance(activiteAProgrammer.value) : null));
const complets = [5, 12, 26];
const fermes = [7, 28];
const evenements = { 13: 'Géminides', 14: 'Géminides', 21: 'Solstice' };
const jourChoisi = computed({ get: () => active.value?.jour ?? null, set: (v) => { if (active.value) active.value.jour = v; } });
const jours = Array.from({ length: 31 }, (_, i) => {
    const numero = i + 1;
    return {
        numero, col: numero % 7, ligne: Math.floor(numero / 7),
        complet: complets.includes(numero), ferme: fermes.includes(numero), evenement: evenements[numero] || null,
    };
});
const creneaux = [
    { heure: '11 h 00', valeur: '11:00', places: 'Complet', complet: true },
    { heure: '15 h 00', valeur: '15:00', places: '18 places' },
    { heure: '17 h 30', valeur: '17:30', places: '4 places' },
    { heure: '20 h 30', valeur: '20:30', places: '32 places' },
];
const creneau = computed({ get: () => active.value?.creneau ?? null, set: (v) => { if (active.value) active.value.creneau = v; } });
/* Créneaux proposés : l'horaire de la séance choisie, puis les créneaux habituels du dôme */
const creneauxActifs = computed(() => {
    const s = seanceActive.value;
    if (!s) return creneaux;
    const propre = { heure: s.heure, valeur: valeurHeure(s.heure), places: s.places.replace(' restantes', '').replace(' restants', '') };
    return [propre, ...creneaux.filter((c) => c.valeur !== propre.valeur)];
});
const libelleDate = (sel) => (sel ? `${nomJour(sel.jour)} ${sel.jour} décembre` : '');
const libelleHeure = (sel) => (sel ? sel.creneau.replace(':', ' h ') : '');
const afficherDate = (sel, options = { weekday: 'long', day: 'numeric', month: 'long' }) => {
    const date = new Date(2026, 11, sel.jour).toLocaleDateString(locale.value, options);
    return locale.value === 'fr' && options.weekday ? date.charAt(0).toUpperCase() + date.slice(1) : date;
};
const afficherHeure = (sel) => {
    if (locale.value === 'fr') return libelleHeure(sel);
    const [heures, minutes] = sel.creneau.split(':').map(Number);
    return new Date(2026, 11, sel.jour, heures, minutes)
        .toLocaleTimeString(locale.value, { hour: 'numeric', minute: '2-digit' });
};
const rappelGeminides = ref(false);

/* Étape III */
const DETAILS_TARIFS = {
    'Plein tarif': 'Adultes et plus de 18 ans', 'Tarif jeune': '12 – 17 ans · étudiants', Enfant: '3 – 11 ans',
    'Tout-petit': 'Moins de 3 ans, sur les genoux', 'Pass famille': '2 adultes + 2 enfants', Adulte: 'Participant ou accompagnateur adulte',
    Billet: 'Place individuelle',
};
/* Grille de l'étape III : tarifs de la séance en cours (mêmes prix que la base : assets/data/seances.json) */
const tarifs = computed(() => Object.entries(tarifsDe(activiteAProgrammer.value)).map(([nom, prix], i) => ({
    id: nom, nom, prix, detail: DETAILS_TARIFS[nom] ?? '', top: 360 + i * 88, quantite: active.value?.quantites[nom] ?? 0,
})));
const options = ref({ livret: true, pmr: false, boucle: false });
/* Récapitulatif de la sélection (toutes les séances choisies) */
const resume = computed(() => ajoutes.value.map((id) => {
    const sel = selection[id];
    const t = tarifsDe(id);
    const lignes = Object.entries(sel.quantites).filter(([, q]) => q > 0).map(([nom, q]) => ({ nom, quantite: q, montant: q * t[nom] }));
    return { id, titre: seance(id).titre, sel, lignes, total: lignes.reduce((x, l) => x + l.montant, 0), billets: lignes.reduce((x, l) => x + l.quantite * (l.nom === 'Pass famille' ? 4 : 1), 0) };
}));
const total = computed(() => resume.value.reduce((x, r) => x + r.total, 0));
const nbActivites = computed(() => ajoutes.value.length);
const codePromo = ref('');
const messagePromo = ref('');
function appliquerPromo() {
    messagePromo.value = appliquerCode(codePromo.value) ? 'Code enregistré : la remise s’appliquera au panier.' : 'Ce code n’est pas valable.';
}
const totalEuros = computed(() => total.value.toFixed(2).replace('.', ','));
const route = useRoute();
const router = useRouter();
const nomJour = (n) => ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][new Date(2026, 11, n).getDay()];
/* Envoie la sélection dans le panier commun (le serveur relit les prix en base), puis la vide */
function mettreAuPanier() {
    let ajoute = false;
    for (const r of resume.value) {
        if (!r.lignes.length) continue;
        const t = tarifsDe(r.id);
        ajoute = ajouterBillets({
            seance: r.id, nom: r.titre, date: libelleDate(r.sel), horaire: libelleHeure(r.sel),
            places: r.lignes.map((l) => ({ libelle: l.nom, prix: t[l.nom], quantite: l.quantite })), ouvrir: false,
        }) || ajoute;
    }
    if (ajoute) {
        ajoutes.value = [];
        for (const id of Object.keys(selection)) delete selection[id];
        activiteAProgrammer.value = null;
    }
    return ajoute;
}
function payer() {
    if (!mettreAuPanier() && !panier.lignes.length) { annoncer('Choisis au moins une séance et un billet.'); return; }
    router.push('/panier/paiement');
}
const alerteBillets = ref('');
function continuerPanier() {
    if (mettreAuPanier()) { alerteBillets.value = ''; router.push('/panier'); }
    else alerteBillets.value = nbActivites.value ? 'Indique au moins un voyageur à l’étape III.' : 'Choisis d’abord une séance à l’étape I.';
}
onMounted(() => {
    const pour = String(route.query.pour || '');
    if (publics.some(([v]) => v === pour)) public_.value = pour;
    const age = String(route.query.age || '');
    if (ages.some(([v]) => v === age)) agesChoisis.value = [age];
});
function changer(tarif, pas) {
    if (!active.value) return;
    active.value.quantites[tarif.nom] = Math.max(0, Math.min(50, (active.value.quantites[tarif.nom] || 0) + pas));
}

/* Étape IV */
const moyens = [
    { valeur: 'carte', nom: 'Carte bancaire', detail: 'Visa, Mastercard, CB' },
    { valeur: 'pass-culture', nom: 'Pass Culture', detail: 'Pour les 15 – 18 ans' },
    { valeur: 'ancv', nom: 'Chèques-vacances', detail: 'ANCV Connect' },
    { valeur: 'sur-place', nom: 'Sur place', detail: 'Groupes et écoles uniquement' },
];
const paiement = ref('carte');
const consentements = ref({ newsletter: false, rappel: true });
/* Compte à rebours vers la prochaine séance : en direct, chaque seconde */
const finRebours = ref(0);
const resteRebours = ref(2 * 3600 + 14 * 60 + 37);
const deuxChiffres = (n) => String(n).padStart(2, '0');
const rebours = computed(() => ({
    h: deuxChiffres(Math.floor(resteRebours.value / 3600)),
    m: deuxChiffres(Math.floor(resteRebours.value / 60) % 60),
    s: deuxChiffres(resteRebours.value % 60),
}));
let minuteurRebours = 0;
onMounted(() => {
    finRebours.value = Date.now() + resteRebours.value * 1000;
    minuteurRebours = setInterval(() => {
        let reste = Math.round((finRebours.value - Date.now()) / 1000);
        if (reste <= 0) { finRebours.value += 24 * 3600 * 1000; reste += 24 * 3600; }
        resteRebours.value = reste;
    }, 1000);
});
onBeforeUnmount(() => clearInterval(minuteurRebours));
</script>

<template>
    <section class="bil-entete" aria-labelledby="titre-page">
        <nav class="fil-ariane visuellement-cache" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li aria-current="page">Billetterie</li>
            </ol>
        </nav>

        <h1 id="titre-page" class="bil-entete__titre"><span>Billetterie</span> <span>Réserve ton voyage</span></h1>
        <p class="bil-entete__intro">Une séance, un atelier, une soirée sous les étoiles : compose ta visite en quatre étapes.</p>

        <ol class="bil-etapes" aria-label="Étapes de la réservation">
            <li v-for="(e, i) in etapes" :key="e.num" :aria-current="i === 0 ? 'step' : null" :class="{ 'est-actif': i === 0 }">
                <a :href="e.cible"><span class="bil-etapes__pastille" aria-hidden="true">{{ e.num }}</span> {{ e.libelle }}</a>
            </li>
        </ol>

        <p class="bil-statut" role="status"><span class="bil-statut__point" aria-hidden="true"></span> Aujourd’hui : ouvert au public · Prochaine séance à 15 h 00</p>
    </section>

    <section id="etape-choisir" class="bil-etape bil-choisir" aria-labelledby="titre-choisir">
        <p class="bil-sur bil-etape__sur">I — Choisir</p>
        <h2 id="titre-choisir" class="bil-etape__titre">Que veux-tu réserver ?</h2>

        <fieldset class="bil-offres">
            <legend class="visuellement-cache">Type d’offre</legend>
            <label v-for="(o, i) in offres" :key="o.valeur" class="bil-offre" :style="{ '--i': i }">
                <input v-model="offre" type="radio" name="offre" :value="o.valeur">
                <img class="bil-offre__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
                <span class="bil-offre__glyphe" aria-hidden="true">{{ o.glyphe }}</span>
                <strong class="bil-offre__titre">{{ o.titre }}</strong>
                <span class="bil-offre__texte">{{ o.texte }}</span>
                <span class="bil-offre__prix">{{ o.prix }}</span>
                <span class="bil-offre__coche" aria-hidden="true">✓</span>
            </label>
        </fieldset>

        <form class="bil-filtres" method="get" @submit.prevent>
            <fieldset class="bil-filtres__groupe" style="--ligne: 0">
                <legend class="bil-filtres__libelle">Pour qui ?</legend>
                <div class="filtres">
                    <label v-for="[v, l] in publics" :key="v"><input v-model="public_" type="radio" name="public" :value="v"> {{ l }}</label>
                </div>
            </fieldset>
            <fieldset class="bil-filtres__groupe" style="--ligne: 1">
                <legend class="bil-filtres__libelle">Âge</legend>
                <div class="filtres">
                    <label v-for="[v, l] in ages" :key="v"><input v-model="agesChoisis" type="checkbox" name="age[]" :value="v"> {{ l }}</label>
                </div>
            </fieldset>
            <fieldset class="bil-filtres__groupe" style="--ligne: 2">
                <legend class="bil-filtres__libelle">Quand ?</legend>
                <div class="filtres">
                    <label v-for="[v, l] in quands" :key="v"><input v-model="quand" type="radio" name="quand" :value="v"> {{ l }}</label>
                </div>
            </fieldset>
        </form>

        <img class="bil-choisir__separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">

        <section v-for="j in journees" :key="j.id" class="bil-jour" :style="{ '--top': j.titreTop + 'px' }" :aria-labelledby="'resultats-' + j.id">
            <h3 :id="'resultats-' + j.id" class="bil-jour__titre">{{ j.titre }}</h3>
            <p class="bil-jour__resume">{{ j.resume }}</p>
            <ul class="bil-jour__liste">
                <li v-for="s in j.seances" :key="s.id" class="bil-seance" :class="{ 'est-ajoute': ajoutes.includes(s.id) }">
                    <time class="bil-seance__heure">{{ s.heure }}</time>
                    <span class="bil-seance__vignette" aria-hidden="true"></span>
                    <div class="bil-seance__infos">
                        <h4>{{ s.titre }} <span v-if="s.nouveau" class="bil-seance__nouveau">Nouveau</span></h4>
                        <p class="bil-seance__meta">{{ s.meta }}</p>
                        <p class="bil-seance__places">{{ s.places }}</p>
                    </div>
                    <p class="bil-seance__prix"><small>dès</small> {{ s.prix }}</p>
                    <div class="bil-seance__actions">
                        <button class="bouton-contour bil-seance__selection" type="button" :aria-pressed="ajoutes.includes(s.id)" @click="basculerPanier(s.id)">
                            <span class="bil-seance__libelles">
                                <span :aria-hidden="ajoutes.includes(s.id)">Ajouter&nbsp; <span aria-hidden="true">✦</span></span>
                                <span :aria-hidden="!ajoutes.includes(s.id)">✓ Ajouté au panier</span>
                            </span>
                            <span class="visuellement-cache"> « {{ s.titre }} » à {{ s.heure }}</span>
                        </button>
                        <a class="bil-seance__decouvrir" href="/calendrier">Découvrir&nbsp; <span aria-hidden="true">→</span><span class="visuellement-cache"> « {{ s.titre }} »</span></a>
                    </div>
                </li>
            </ul>
        </section>

        <a class="bil-lien bil-choisir__calendrier" href="/calendrier">Voir tout le calendrier&nbsp; <span aria-hidden="true">→</span></a>
        <div class="bil-validation bil-choisir__validation">
            <p role="status"><span aria-hidden="true">✦</span> {{ ajoutes.length ? `${ajoutes.length} activité${ajoutes.length > 1 ? "s" : ""} sélectionnée${ajoutes.length > 1 ? "s" : ""}` : "Aucune activité sélectionnée" }}</p>
            <a class="bouton-dore" href="#etape-date">Continuer : date &amp; horaire&nbsp; <span aria-hidden="true">→</span></a>
        </div>
    </section>

    <section id="etape-date" class="bil-etape bil-date" aria-labelledby="titre-date">
        <div class="bil-voile bil-voile--bleu" aria-hidden="true"></div>
        <p class="bil-sur bil-etape__sur">II — Date &amp; horaire</p>
        <h2 id="titre-date" class="bil-etape__titre">Quand viens-tu ?</h2>

        <p id="activite-a-programmer" class="bil-date__activite-libelle">Activité à programmer</p>
        <div class="filtres bil-date__activites" role="group" aria-labelledby="activite-a-programmer">
            <button v-for="id in ajoutes" :key="id" type="button" :aria-pressed="activiteAProgrammer === id" @click="activiteAProgrammer = id">{{ seance(id).titre }}</button>
            <a v-if="!ajoutes.length" class="bil-lien" href="#etape-choisir">Choisis d’abord une séance à l’étape I&nbsp; <span aria-hidden="true">↑</span></a>
        </div>

        <button type="button" class="bil-cal__nav bil-cal__nav--precedent" aria-label="Mois précédent">‹</button>
        <p class="bil-cal__mois" aria-live="polite">Décembre 2026</p>
        <button type="button" class="bil-cal__nav bil-cal__nav--suivant" aria-label="Mois suivant">›</button>

        <div class="bil-cal" role="grid" aria-label="Disponibilités de décembre 2026">
            <div class="bil-cal__jours-semaine" role="row">
                <abbr v-for="(j, i) in ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']" :key="j" role="columnheader" :title="['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][i]" :style="{ '--col': i }">{{ j }}</abbr>
            </div>
            <div role="rowgroup">
                <button v-for="j in jours" :key="j.numero" type="button" role="gridcell" class="bil-cal__jour"
                    :class="{ 'est-indisponible': j.complet || j.ferme, 'est-evenement': j.evenement, 'est-choisi': jourChoisi === j.numero, 'est-attenue': j.evenement && j.numero !== 13 }"
                    :style="{ '--col': j.col, '--ligne': j.ligne }" :disabled="j.complet || j.ferme || !active" :aria-pressed="jourChoisi === j.numero" @click="jourChoisi = j.numero">
                    <span class="bil-cal__numero">{{ j.numero }}</span><span class="visuellement-cache"> décembre</span>
                    <span v-if="j.complet" class="bil-cal__etat">Complet</span>
                    <span v-else-if="j.ferme" class="bil-cal__etat bil-cal__etat--ferme">Fermé</span>
                    <span v-else-if="j.evenement" class="bil-cal__evenement"><span aria-hidden="true">✦</span> {{ j.evenement }}</span>
                    <span v-else class="bil-cal__dispo" aria-hidden="true"></span>
                </button>
            </div>
        </div>
        <p class="bil-cal__legende"><span aria-hidden="true">●</span>&nbsp; places disponibles&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span aria-hidden="true">✦</span>&nbsp; événement céleste&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; COMPLET / FERMÉ atténués</p>

        <fieldset class="bil-creneaux">
            <legend><span class="bil-creneaux__jour">{{ active ? afficherDate(active, { weekday: 'long' }) : 'Créneaux' }}</span> <span class="bil-creneaux__date">{{ active ? afficherDate(active, { day: 'numeric', month: 'long' }) : 'choisis une séance' }}</span></legend>
            <div class="bil-creneaux__liste">
                <label v-for="c in creneauxActifs" :key="c.valeur" class="bil-creneau" :class="{ 'est-complet': c.complet }">
                    <input v-model="creneau" type="radio" name="creneau" :value="c.valeur" :disabled="c.complet || !active">
                    <span class="bil-creneau__heure">{{ c.heure }}</span>
                    <span class="bil-creneau__places">{{ c.places }}</span>
                </label>
            </div>
        </fieldset>

        <div class="bil-rebours">
            <p class="bil-rebours__libelle">Prochaine séance · Le grand plongeon dans</p>
            <p class="bil-rebours__chiffres" role="timer"><span><strong>{{ rebours.h }}</strong> h</span> <span><strong>{{ rebours.m }}</strong> min</span> <span><strong>{{ rebours.s }}</strong> s</span></p>
        </div>

        <aside class="bil-celeste" aria-labelledby="titre-geminides">
            <p class="bil-celeste__sur"><span aria-hidden="true">✦</span> Événement céleste · 13 – 14 décembre</p>
            <h3 id="titre-geminides">Les Géminides : jusqu’à 120 étoiles filantes par heure</h3>
            <label class="bil-interrupteur"><input v-model="rappelGeminides" type="checkbox" role="switch"> M’envoyer un rappel par e-mail (avec mon accord)</label>
            <a class="bil-celeste__lien" href="/calendrier">Voir la séance associée&nbsp; <span aria-hidden="true">→</span></a>
        </aside>
        <a class="bil-date__agenda" href="#" download>Ajouter à mon agenda (.ics)&nbsp; <span aria-hidden="true">↓</span></a>

        <span class="bil-filet bil-date__filet" aria-hidden="true"></span>
        <a class="bil-retour" href="#etape-choisir"><span aria-hidden="true">←</span>&nbsp; Retour au choix</a>
        <div class="bil-validation bil-date__validation">
            <p>{{ active ? `${afficherDate(active)} · ${afficherHeure(active)}` : 'Aucune séance choisie' }}</p>
            <a class="bouton-dore" href="#etape-billets">Continuer : billets&nbsp; <span aria-hidden="true">→</span></a>
        </div>
    </section>

    <section id="etape-billets" class="bil-etape bil-billets" aria-labelledby="titre-billets">
        <p class="bil-sur bil-etape__sur">III — Billets</p>
        <h2 id="titre-billets" class="bil-etape__titre">Combien de voyageurs ?</h2>

        <h3 class="bil-billets__activite">{{ seanceActive ? seanceActive.titre : 'Aucune séance choisie' }}</h3>
        <p class="bil-billets__meta">
            <template v-if="active">{{ afficherDate(active) }} · {{ afficherHeure(active) }} · <span>Salle du dôme</span></template>
            <template v-else>Ajoute une séance à l’étape I pour choisir tes billets</template>
        </p>
        <a v-if="active" class="bil-billets__modifier" href="#etape-date">Modifier<span class="visuellement-cache"> la date de « {{ seanceActive.titre }} »</span></a>

        <ul class="bil-tarifs">
            <li v-for="t in tarifs" :key="t.id" class="bil-tarif" :style="{ '--top': t.top + 'px' }">
                <p class="bil-tarif__nom">{{ t.nom }}</p>
                <p class="bil-tarif__detail">{{ t.detail }}</p>
                <p class="bil-tarif__prix">{{ t.prix ? t.prix + ' €' : 'Gratuit' }}</p>
                <div class="bil-quantite" role="group" :aria-label="'Quantité ' + t.nom">
                    <button type="button" class="bil-quantite__moins" :disabled="t.quantite === 0" aria-label="Diminuer" @click="changer(t, -1)">−</button>
                    <output aria-live="polite">{{ t.quantite }}</output>
                    <button type="button" class="bil-quantite__plus" aria-label="Augmenter" @click="changer(t, 1)">+</button>
                </div>
            </li>
        </ul>
        <span class="bil-filet bil-billets__filet-fin" aria-hidden="true"></span>

        <p class="bil-billets__note"><span aria-hidden="true">✦</span>&nbsp; Pass Culture accepté : tu pourras l’utiliser à l’étape IV.</p>

        <fieldset class="bil-options">
            <legend class="bil-filtres__libelle">Options &amp; accessibilité</legend>
            <label class="bil-interrupteur"><input v-model="options.livret" type="checkbox" role="switch" name="options[]" value="livret"> Livret de préparation enfant (PDF) — offert</label>
            <label class="bil-interrupteur"><input v-model="options.pmr" type="checkbox" role="switch" name="options[]" value="pmr"> Place PMR + accompagnant gratuit</label>
            <label class="bil-interrupteur"><input v-model="options.boucle" type="checkbox" role="switch" name="options[]" value="boucle"> Boucle magnétique / audiodescription</label>
        </fieldset>

        <span class="bil-filet bil-filet--leger bil-billets__filet-atelier" aria-hidden="true"></span>
        <div class="bil-autres">
            <details v-for="r in resume.filter((x) => x.id !== activiteAProgrammer)" :key="r.id" class="bil-atelier">
                <summary>
                    <h3>{{ r.titre }}</h3>
                    <span class="bil-atelier__meta">{{ afficherDate(r.sel) }} · {{ afficherHeure(r.sel) }} · <span>{{ r.billets ? `${r.billets} billet${r.billets > 1 ? 's' : ''}` : 'aucun billet' }}</span></span>
                    <span class="bil-atelier__prix">{{ r.total }} €&nbsp;&nbsp; <span aria-hidden="true">▾</span></span>
                </summary>
                <p>{{ r.lignes.map((l) => `${l.quantite} × ${l.nom}`).join(' + ') || 'Aucun billet pour l’instant.' }} <button class="lien-bouton" type="button" @click="activiteAProgrammer = r.id">Modifier</button></p>
            </details>
            <a class="bouton-contour bil-billets__ajouter" href="#etape-choisir">+&nbsp; Ajouter une autre activité</a>
        </div>

        <img class="bil-coin bil-coin--haut" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
        <aside class="bil-panier" aria-labelledby="titre-ton-panier" data-collant>
            <h3 id="titre-ton-panier" class="bil-panier__sur">Ta sélection · {{ nbActivites }} activité{{ nbActivites > 1 ? 's' : '' }}</h3>
            <p v-if="!nbActivites" class="bil-panier__vide">Rien pour l’instant : ajoute une séance à l’étape I.</p>
            <template v-for="(r, i) in resume" :key="r.id">
                <hr v-if="i">
                <h4>{{ r.titre }}</h4>
                <dl>
                    <div v-for="l in r.lignes" :key="l.nom"><dt>{{ l.quantite }} × {{ l.nom }}</dt><dd>{{ l.montant }} €</dd></div>
                    <div v-if="!r.lignes.length"><dt>Aucun billet choisi</dt><dd>—</dd></div>
                </dl>
            </template>
            <form class="champ bil-promo" method="post" @submit.prevent="appliquerPromo">
                <label for="billetterie-code-promo">Code promo</label>
                <input id="billetterie-code-promo" v-model="codePromo" name="code" type="text" placeholder="URANIE10" autocomplete="off">
                <button type="submit" aria-label="Appliquer le code promo">→</button>
            </form>
            <p v-if="messagePromo" class="bil-panier__note" role="status">{{ messagePromo }}</p>
            <hr class="bil-panier__or">
            <p class="bil-panier__total">Total <strong>{{ total }} €</strong></p>
            <p v-if="alerteBillets" class="champ__erreur" role="alert">{{ alerteBillets }}</p>
            <button class="bouton-dore" type="button" @click="continuerPanier">Ajouter au panier&nbsp; <span aria-hidden="true">→</span></button>
            <p class="bil-panier__note">Annulation gratuite jusqu’à 48 h avant.</p>
        </aside>
        <img class="bil-coin bil-coin--bas" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
    </section>

    <section id="etape-paiement" class="bil-etape bil-paiement" aria-labelledby="titre-paiement">
        <div class="bil-voile bil-voile--violet" aria-hidden="true"></div>
        <img class="bil-paiement__arche" src="/images/ornements/arche.svg" alt="" aria-hidden="true">
        <p class="bil-sur bil-etape__sur">IV — Coordonnées &amp; paiement</p>
        <h2 id="titre-paiement" class="bil-etape__titre bil-paiement__titre">Dernière étape avant le décollage</h2>

        <form class="bil-calque" method="post" @submit.prevent="payer">
            <div class="bil-compte">
                <p>Déjà membre de l’équipage ?</p>
                <a class="bil-compte__connexion" href="/connexion?retour=/billetterie">Se connecter</a>
                <a href="/creer-un-compte">Créer un compte</a>
            </div>

            <div class="bil-champs">
                <div class="champ"><label for="paiement-prenom">Prénom</label><input id="paiement-prenom" v-model="panier.coordonnees.prenom" name="prenom" type="text" autocomplete="given-name" placeholder="Léa" required></div>
                <div class="champ"><label for="paiement-nom">Nom</label><input id="paiement-nom" v-model="panier.coordonnees.nom" name="nom" type="text" autocomplete="family-name" placeholder="Martin" required></div>
                <div class="champ"><label for="paiement-email">Adresse e-mail</label><input id="paiement-email" v-model="panier.coordonnees.email" name="email" type="email" autocomplete="email" placeholder="lea.martin@exemple.fr" required></div>
                <div class="champ"><label for="paiement-telephone">Téléphone</label><input id="paiement-telephone" v-model="panier.coordonnees.telephone" name="telephone" type="tel" autocomplete="tel" placeholder="06 12 34 56 78"></div>
                <div class="champ"><label for="paiement-cp">Code postal</label><input id="paiement-cp" v-model="panier.coordonnees.codePostal" name="code_postal" type="text" autocomplete="postal-code" inputmode="numeric" placeholder="69000"></div>
                <div class="champ"><label for="paiement-source">Comment nous as-tu connus ?</label>
                    <select id="paiement-source" name="source">
                        <option>Bouche-à-oreille</option>
                        <option>Réseaux sociaux</option>
                        <option>Presse</option>
                        <option>École</option>
                        <option>Autre</option>
                    </select>
                </div>
            </div>

            <div class="bil-consentements">
                <label class="bil-interrupteur"><input v-model="consentements.newsletter" type="checkbox" role="switch" name="newsletter"> Recevoir la lettre céleste et les offres du planétarium</label>
                <label class="bil-interrupteur"><input v-model="consentements.rappel" type="checkbox" role="switch" name="rappel"> M’envoyer un rappel par e-mail la veille de ma visite</label>
                <label class="bil-interrupteur"><input type="checkbox" role="switch" name="cgv" required> <span>J’accepte les <a href="/cgv">conditions générales de vente (CGV)</a> et la <a href="/confidentialite">politique RGPD</a></span></label>
            </div>

            <fieldset class="bil-moyens">
                <legend class="bil-filtres__libelle">Moyen de paiement</legend>
                <div class="bil-moyens__liste">
                    <label v-for="m in moyens" :key="m.valeur" class="bil-moyen">
                        <input v-model="paiement" type="radio" name="paiement" :value="m.valeur">
                        <span class="bil-moyen__nom">{{ m.nom }}</span>
                        <span class="bil-moyen__detail">{{ m.detail }}</span>
                    </label>
                </div>
            </fieldset>
            <p class="bil-paiement__note"><span aria-hidden="true">✦</span>&nbsp; Tu saisiras tes informations bancaires sur la page sécurisée de notre prestataire de paiement : elles ne transitent jamais par le site du planétarium.</p>

            <aside class="bil-panier bil-recap" aria-labelledby="titre-recap-commande" data-collant>
                <h3 id="titre-recap-commande" class="bil-panier__sur">Récapitulatif de ta commande</h3>
                <dl>
                    <div v-for="r in resume.filter((x) => x.lignes.length)" :key="r.id"><dt>{{ r.titre }} · {{ r.billets }} billet{{ r.billets > 1 ? 's' : '' }}</dt><dd>{{ r.total }} €</dd></div>
                    <div v-if="!total"><dt>Aucun billet sélectionné</dt><dd>—</dd></div>
                    <div v-if="options.livret"><dt>Livret de préparation (PDF)</dt><dd>offert</dd></div>
                </dl>
                <hr class="bil-panier__or">
                <p class="bil-panier__total">Total TTC <strong>{{ total }} €</strong></p>
                <button class="bouton-dore" type="submit" :disabled="!total"><span aria-hidden="true">✦</span>&nbsp; Payer {{ totalEuros }} €</button>
                <p class="bil-panier__note">Paiement sécurisé · e-billets envoyés par mail · annulation gratuite 48 h avant.</p>
            </aside>
        </form>
    </section>

    <section class="preparer-visite" aria-labelledby="titre-preparer">
        <img class="preparer-visite__separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <h2 id="titre-preparer">Prépare ta visite</h2>

        <ul class="preparer-visite__infos">
            <li>
                <span class="preparer-visite__glyphe" aria-hidden="true">☾</span>
                <h3>Accès</h3>
                <p>12 allée des Étoiles, 69000 Lyon. Entrée principale sous le dôme.</p>
                <a href="/infos-pratiques">Voir le plan &nbsp;<span aria-hidden="true">→</span></a>
            </li>
            <li>
                <span class="preparer-visite__glyphe" aria-hidden="true">✦</span>
                <h3>Transports</h3>
                <p>Tram T3 arrêt « Uranie », bus 52 et 64, vélos en libre-service.</p>
                <a href="/infos-pratiques">Itinéraire &nbsp;<span aria-hidden="true">→</span></a>
            </li>
            <li>
                <span class="preparer-visite__glyphe" aria-hidden="true">✧</span>
                <h3>Parking</h3>
                <p>120 places gratuites, 6 places PMR et bornes de recharge.</p>
                <a href="/infos-pratiques">Infos parking &nbsp;<span aria-hidden="true">→</span></a>
            </li>
            <li>
                <span class="preparer-visite__glyphe" aria-hidden="true">✶</span>
                <h3>Livret enfant</h3>
                <p>Un livret de jeux à imprimer pour préparer la visite.</p>
                <a href="#" download>Télécharger le PDF &nbsp;<span aria-hidden="true">↓</span></a>
            </li>
        </ul>

        <p class="bandeau-accessibilite">
            <span>Le dôme est accessible à tous : places PMR, boucle magnétique, séances « relax » et supports en FALC.</span>
            <a href="/accessibilite">Infos &amp; accessibilité &nbsp;<span aria-hidden="true">→</span></a>
        </p>

        <section class="faq-courte" aria-labelledby="titre-faq-courte">
            <h3 id="titre-faq-courte">Questions fréquentes</h3>
            <details open>
                <summary>Puis-je modifier ou annuler ma réservation ?</summary>
                <p>Oui, gratuitement jusqu’à 48 h avant la séance depuis ton espace utilisateur ou le lien reçu par e-mail. Au-delà, contacte-nous : nous trouverons une solution.</p>
            </details>
            <details>
                <summary>Les billets sont-ils nominatifs ?</summary>
                <p>[à compléter]</p>
            </details>
            <details>
                <summary>Que se passe-t-il si j’arrive en retard ?</summary>
                <p>[à compléter]</p>
            </details>
            <a href="/faq">Toute la FAQ &nbsp;<span aria-hidden="true">→</span></a>
        </section>
    </section>
</template>
