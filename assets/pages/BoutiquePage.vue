<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { reduit } from '../composables/useSite';
import { useRouter } from 'vue-router';
import { api } from '../stores/api';
import { utilisateur } from '../stores/compte';
import { CATALOGUE, RAYONS, basculerEnvie, demanderAlerte, envies, libelleRayon, produit } from '../stores/catalogue';
import { ajouterProduit, annoncer, ui } from '../stores/panier';
import { jeux } from '../stores/accessibilite';
import { eurosCourt } from '../stores/stockage';

/* Ouvre « Choisir mon article » quand l'article a des options, sinon l'ajoute directement */
function acheter(id, variante = null) {
    const p = produit(id);
    if (p?.variantes && !variante) ui.article = { id };
    else ajouterProduit(id, { variante });
}

const rayons = ['Tout', 'Peluches', 'Maquettes & déco', 'Papeterie', 'Jeux & puzzles', 'Affiches d’artistes', 'Expériences'];
const rayonActif = ref('Tout');
const rayonsCoches = ref([]);
const prixChoisi = ref('');
const ageChoisi = ref('');
const enStock = ref(true);
const retraitJour = ref(false);
const recherche = ref('');
const tri = ref('nouveautes');
const page = ref(1);
const PAR_PAGE = 12;
function choisirRayon(r) {
    rayonActif.value = r;
    const id = RAYONS.find((x) => x.libelle === r)?.id;
    rayonsCoches.value = id ? [id] : [];
    page.value = 1;
    document.getElementById('catalogue')?.scrollIntoView({ behavior: reduit() ? 'auto' : 'smooth' });
}
const sansAccents = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const resultats = computed(() => {
    const q = sansAccents(recherche.value.trim());
    let liste = CATALOGUE.filter((p) =>
        (!rayonsCoches.value.length || rayonsCoches.value.includes(p.rayon))
        && (!prixChoisi.value || (prixChoisi.value === 'moins-15' ? p.prix < 15 : prixChoisi.value === '15-40' ? p.prix >= 15 && p.prix <= 40 : p.prix > 40))
        && (!ageChoisi.value || (ageChoisi.value === '3' ? p.age <= 3 : ageChoisi.value === '6' ? p.age <= 6 : p.age >= 9))
        && (!enStock.value || !p.epuise)
        && (!retraitJour.value || p.retraitJour)
        && (!q || sansAccents(`${p.nom} ${p.texte} ${libelleRayon(p.rayon)}`).includes(q)));
    if (tri.value === 'prix-croissant') liste = [...liste].sort((a, b) => a.prix - b.prix);
    else if (tri.value === 'prix-decroissant') liste = [...liste].sort((a, b) => b.prix - a.prix);
    else liste = [...liste].sort((a, b) => a.ordre - b.ordre);
    return liste;
});
const nbPages = computed(() => Math.max(1, Math.ceil(resultats.value.length / PAR_PAGE)));
const fichesPage = computed(() => resultats.value.slice((page.value - 1) * PAR_PAGE, page.value * PAR_PAGE));
watch([rayonsCoches, prixChoisi, ageChoisi, enStock, retraitJour, recherche, tri], () => { page.value = 1; });
const nombreRayon = (id) => CATALOGUE.filter((p) => p.rayon === id).length;
function reinitialiserFiltres() {
    rayonsCoches.value = []; prixChoisi.value = ''; ageChoisi.value = ''; enStock.value = true; retraitJour.value = false; recherche.value = ''; rayonActif.value = 'Tout';
}
function allerPage(n) {
    page.value = Math.min(nbPages.value, Math.max(1, n));
    document.getElementById('catalogue')?.scrollIntoView({ behavior: reduit() ? 'auto' : 'smooth' });
}
function envie(id, nom) { annoncer(basculerEnvie(id) ? `${nom} ajouté à votre liste.` : `${nom} retiré de votre liste.`); }
const router = useRouter();
/* « Me prévenir » : enregistré en base avec l'e-mail du compte */
async function alerte(cle) {
    if (!utilisateur.value) { annoncer('Connecte-toi pour être prévenu·e du retour en stock.'); router.push(`/connexion?retour=${encodeURIComponent('/boutique')}`); return; }
    const r = await api('/messages', { methode: 'POST', corps: { type: 'alerte', email: utilisateur.value.email, donnees: { produit: cle }, page: '/boutique' } });
    if (r.erreur) { annoncer(r.erreur); return; }
    demanderAlerte(cle);
    annoncer(`C’est noté : nous t’écrirons à ${utilisateur.value.email}.`);
}
const idsPirates = { 'Planches d’autocollants': 'autocollants', 'Puzzle du dôme': 'puzzle-dome', 'Figurines du cosmos': 'figurines' };
const idsAffiches = { 'La Voie lactée sur le Mont-Blanc': 'affiche-voie-lactee', 'Les douze constellations du zodiaque': 'affiche-zodiaque' };
const idsProduits3d = { kit: 'kit-dome', livre: 'livre-mythes', calendrier: 'calendrier-2027', pins: 'pins' };
const nbBadges = computed(() => jeux.badges.length);
function ajouterCarte() {
    const f = formats.find((x) => x.id === format.value);
    const pal = palettes.find((x) => x.id === palette.value);
    ajouterProduit('carte-ciel', {
        variante: f.id === '30x40' ? '30 × 40 cm' : '50 × 70 cm', prix: totalCarte.value, cadre: cadre.value,
        detail: `${occasion.value} · ${carteDate.value}, ${carteHeure.value} · ${carteLieu.value} · ${pal.nom}${cadre.value ? ' · cadre art nouveau' : ''}${nomsConstellations.value ? ' · noms des constellations' : ''}${carteDedicace.value ? ` · « ${carteDedicace.value} »` : ''}`,
    });
}
const carteDate = ref('21 juin 2015');
const carteHeure = ref('22 h 00');
const carteLieu = ref('Paris, France');
const carteDedicace = ref('Le soir de notre mariage · Camille & Alex');

const filtres = [
    { id: 'rayon', titre: 'Rayon', type: 'checkbox', options: [
        { valeur: 'peluches', libelle: 'Peluches', nombre: 2 },
        { valeur: 'maquettes', libelle: 'Maquettes & déco', nombre: 4, coche: true },
        { valeur: 'papeterie', libelle: 'Papeterie', nombre: 5 },
        { valeur: 'jeux', libelle: 'Jeux & puzzles', nombre: 4 },
        { valeur: 'affiches', libelle: 'Affiches d’artistes', nombre: 3 },
        { valeur: 'experiences', libelle: 'Expériences', nombre: 2 },
    ] },
    { id: 'prix', titre: 'Prix', type: 'radio', options: [
        { valeur: 'moins-15', libelle: 'Moins de 15 €' },
        { valeur: '15-40', libelle: '15 € – 40 €' },
        { valeur: 'plus-40', libelle: 'Plus de 40 €' },
    ] },
    { id: 'age', titre: 'Âge', type: 'radio', options: [
        { valeur: '3', libelle: 'Dès 3 ans' },
        { valeur: '6', libelle: 'Dès 6 ans' },
        { valeur: 'ado-adulte', libelle: 'Ado et adulte' },
    ] },
    { id: 'disponibilite', titre: 'Disponibilité', type: 'checkbox', options: [
        { valeur: 'stock', libelle: 'En stock', coche: true },
        { valeur: 'retrait-jour', libelle: 'Retrait à l’accueil aujourd’hui' },
    ] },
];


const couleurs = [
    { id: 'nuit', nom: 'Bleu nuit', teinte: '#151b38' },
    { id: 'violet', nom: 'Violet', teinte: '#66528f' },
    { id: 'rose', nom: 'Vieux rose', teinte: '#a86b85' },
];
const peluches = [
    { id: 'calliope', nom: 'Calliope', meta: 'Dès la naissance · 30 cm', prix: '29 €',
      texte: 'La muse des récits, douce comme un nuage d’étoiles. Brodée, sans pièce détachable.',
      image: 'Peluche Calliope assise, robe étoilée, broderies dorées, sur fond bleu nuit' },
    { id: 'uranie', nom: 'Uranie', meta: 'Dès 3 ans · 35 cm', prix: '32 €',
      texte: 'La gardienne du dôme et sa longue chevelure violette. L’amie des petits pirates.',
      image: 'Peluche Uranie debout, cheveux violets, tenue crème et violette, petite couronne' },
];
const couleurPeluche = ref({ calliope: 'nuit', uranie: 'nuit' });

const produits3d = [
    { id: 'kit', classe: 'btq-produit--kit', fichier: 'kit-dome-1.jpg', categorie: 'Maquette à construire · Dès 9 ans', nom: 'Construis ton dôme',
      texte: '84 panneaux de carton à assembler sans colle, face intérieure percée d’étoiles : glissez une lampe dedans, le ciel apparaît.', prix: '34 €', miniatures: true },
    { id: 'livre', classe: 'btq-produit--livre', fichier: 'livre-1.jpg', categorie: 'Livre illustré · Exclusif au dôme', nom: 'Mythes du ciel',
      texte: 'Les légendes des constellations, illustrées à l’encre dorée. Édition reliée, signet en ruban.', prix: '26 €', miniatures: true },
    { id: 'calendrier', classe: 'btq-produit--calendrier', fichier: 'calendrier-1.jpg', categorie: 'Calendrier mural · 2027', nom: 'Calendrier du ciel 2027',
      texte: 'Les phases de la Lune et les grands rendez-vous célestes, mois par mois, avec l’heure exacte.', prix: '19 €', miniatures: true },
    { id: 'pins', classe: 'btq-produit--pins', fichier: 'pins-1.jpg', categorie: 'Collection · 5 pin’s émaillés', nom: 'Cinq pin’s du ciel',
      texte: 'Rose des vents, Lune, comète, dôme et planète : émail et métal doré, sur leur carte de collection.', prix: '8 € pièce · 35 € les cinq', miniatures: false },
];

const occasions = ['Naissance', 'Mariage', 'Rencontre', 'Voyage', 'Autre'];
const occasion = ref('Mariage');
const palettes = [
    { id: 'nuit-or', nom: 'Nuit et or', teinte: 'transparent' },
    { id: 'indigo-or', nom: 'Indigo et or', teinte: '#2b216b' },
    { id: 'paon-cuivre', nom: 'Paon et cuivre', teinte: '#0d474c' },
];
const palette = ref('nuit-or');
const formats = [
    { id: '30x40', libelle: '30 × 40 cm · 39 €', prix: 39 },
    { id: '50x70', libelle: '50 × 70 cm · 59 €', prix: 59 },
];
const format = ref('30x40');
const cadre = ref(false);
const nomsConstellations = ref(true);
const totalCarte = computed(() => formats.find((f) => f.id === format.value).prix + (cadre.value ? 35 : 0));

const articlesPirates = [
    { nom: 'Planches d’autocollants', texte: 'Constellations, planètes et mascottes · 4 planches pailletées', prix: '6 €',
      image: 'Planches d’autocollants dorés et pailletés : planètes, étoiles, Uranie' },
    { nom: 'Puzzle du dôme', texte: '100 pièces dès 6 ans · 500 pièces pour les grands', prix: '14 € · 22 €',
      image: 'Puzzle à moitié assemblé du dôme sous la Voie lactée, boîte art nouveau' },
    { nom: 'Figurines du cosmos', texte: 'Planètes, galaxies et étoiles à collectionner, peintes à la main', prix: '9 € pièce',
      image: 'Figurines : Saturne à anneaux, galaxie spirale, étoile, sur un socle doré' },
];

const affiches = [
    { nom: 'La Voie lactée sur le Mont-Blanc', tirage: 'Tirage n° 12 / 50', artiste: 'Léa M. · Illustratrice · Annecy', prix: '45 €',
      image: 'Affiche sérigraphiée : Voie lactée au-dessus des sommets, aplats bleu nuit et or' },
    { nom: 'Les douze constellations du zodiaque', tirage: 'Tirage n° 3 / 30', artiste: 'Samir D. · Graveur · Chambéry', prix: '60 €',
      image: 'Gravure ornementale des douze constellations dans un cadre de volutes' },
    { nom: 'Uranie, muse du ciel', tirage: 'Épuisée', artiste: 'Collectif Albédo · Atelier de sérigraphie · Albertville', epuisee: true,
      image: 'Portrait art nouveau d’Uranie, chevelure en volutes d’étoiles, or et violet' },
];

const services = [
    { icone: '✦', titre: 'Retrait à l’accueil', texte: 'Gratuit, prêt en 2 h' },
    { icone: '☾', titre: 'Emballage cadeau', texte: 'Papier art nouveau offert' },
    { icone: '⟳', titre: 'Retours', texte: '30 jours pour changer d’avis' },
    { icone: '❖', titre: 'Paiement sécurisé', texte: 'Carte, Pass Culture, chèque-cadeau' },
];
/* Visionneuse 3D : changement de vue en fondu (300 ms) et inclinaison 3D (±6°) qui suit la souris */
const vues = ref({});
const choisirVue = (id, n) => { vues.value = { ...vues.value, [id]: n }; };
const vueDe = (id) => vues.value[id] ?? 0;
function incliner(e) {
    if (reduit()) return;
    const cadre = e.currentTarget;
    const r = cadre.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    cadre.style.setProperty('--incl-x', `${(-y * 12).toFixed(2)}deg`);
    cadre.style.setProperty('--incl-y', `${(x * 12).toFixed(2)}deg`);
}
function redresser(e) {
    e.currentTarget.style.setProperty('--incl-x', '0deg');
    e.currentTarget.style.setProperty('--incl-y', '0deg');
}

/* Éventail des cartes du ciel : les affiches s'écartent de ±7° à ±10° au défilement */
const sectionCarte = ref(null);
let imageEventail = 0;
function ecarter() {
    imageEventail = 0;
    const el = sectionCarte.value;
    if (!el) return;
    const r = el.getBoundingClientRect(), h = window.innerHeight;
    const k = reduit() ? 0 : Math.min(1, Math.max(0, (h - r.top) / (h + r.height * 0.5)));
    el.style.setProperty('--ecart', k.toFixed(3));
}
const surDefilement = () => { if (!imageEventail) imageEventail = requestAnimationFrame(ecarter); };
onMounted(() => { ecarter(); window.addEventListener('scroll', surDefilement, { passive: true }); });
onBeforeUnmount(() => { window.removeEventListener('scroll', surDefilement); cancelAnimationFrame(imageEventail); });
</script>

<template>
    <section class="btq-entete" aria-labelledby="titre-page">
        <nav class="fil-ariane visuellement-cache" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li aria-current="page">Boutique</li>
            </ol>
        </nav>

        <h1 id="titre-page" class="btq-entete__titre">La boutique Uranie</h1>
        <div class="btq-entete__intro">
            <p>Des objets nés sous le dôme : compagnons en peluche, maquettes, cartes du ciel et affiches d’artistes. Emportez un morceau de ciel chez vous.</p>
            <ul>
                <li>Retrait gratuit à l’accueil du dôme</li>
                <li>Emballage cadeau art nouveau offert</li>
            </ul>
        </div>

        <article class="btq-vitrine" aria-labelledby="titre-vitrine">
            <div class="btq-image btq-vitrine__image" role="img" aria-label="Lampe Uranie : coupole de verre bleu nuit sur pied en laiton doré">
                <span aria-hidden="true">◌&nbsp; CAPTURE 3D · glisser « lampe-1.jpg »<br>(dossier « captures produits »)</span>
            </div>
            <p class="btq-vitrine__sur"><span aria-hidden="true">✦&nbsp; </span>La pièce maîtresse</p>
            <h2 id="titre-vitrine" class="btq-vitrine__titre">Lampe Uranie</h2>
            <p class="btq-vitrine__texte">Une coupole de verre bleu nuit qui projette le ciel étoilé sur vos murs. Laiton doré, lumière douce, minuterie.</p>
            <p class="btq-vitrine__prix">89 €</p>
            <button class="bouton-dore btq-vitrine__bouton" type="button" @click="acheter('lampe-uranie')">Ajouter au panier<span class="visuellement-cache"> : Lampe Uranie</span></button>
        </article>

        <nav class="btq-rayons" aria-label="Rayons de la boutique">
            <ul class="filtres" data-vue-filtres>
                <li v-for="rayon in rayons" :key="rayon">
                    <button type="button" :aria-pressed="rayonActif === rayon" @click="choisirRayon(rayon)">{{ rayon }}</button>
                </li>
            </ul>
        </nav>
    </section>

    <section id="catalogue" class="btq-catalogue" aria-labelledby="titre-catalogue">
        <img class="btq-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-catalogue__sur"><span aria-hidden="true">✦&nbsp; </span>Commander en quelques clics</p>
        <h2 id="titre-catalogue" class="btq-titre btq-catalogue__titre">Tous les articles</h2>

        <form class="btq-barre" method="get" role="search" data-collant data-collant-fin=".btq-grille" @submit.prevent>
            <p class="btq-barre__nombre" role="status">{{ resultats.length }} article{{ resultats.length > 1 ? 's' : '' }}</p>
            <label class="btq-barre__recherche">
                <span aria-hidden="true">⌕</span>
                <span class="visuellement-cache">Rechercher un article</span>
                <input v-model="recherche" name="q" type="search" placeholder="Rechercher un article…">
            </label>
            <label class="btq-barre__tri">
                <span class="visuellement-cache">Trier les articles</span>
                <select v-model="tri" name="tri">
                    <option value="nouveautes">Trier : nouveautés</option>
                    <option value="prix-croissant">Trier : prix croissant</option>
                    <option value="prix-decroissant">Trier : prix décroissant</option>
                </select>
                <span aria-hidden="true">▾</span>
            </label>
        </form>

        <aside class="btq-filtres" aria-label="Filtres">
            <fieldset>
                <legend>Rayon</legend>
                <label v-for="r in RAYONS" :key="r.id">
                    <input v-model="rayonsCoches" type="checkbox" name="rayon" :value="r.id">
                    <span>{{ r.libelle }}&nbsp; ({{ nombreRayon(r.id) }})</span>
                </label>
            </fieldset>
            <fieldset v-for="filtre in filtres.filter((f) => f.id === 'prix' || f.id === 'age')" :key="filtre.id">
                <legend>{{ filtre.titre }}</legend>
                <label v-for="option in filtre.options" :key="option.valeur">
                    <input v-if="filtre.id === 'prix'" v-model="prixChoisi" type="radio" name="prix" :value="option.valeur" @click="prixChoisi === option.valeur && (prixChoisi = '')">
                    <input v-else v-model="ageChoisi" type="radio" name="age" :value="option.valeur" @click="ageChoisi === option.valeur && (ageChoisi = '')">
                    <span>{{ option.libelle }}</span>
                </label>
            </fieldset>
            <fieldset>
                <legend>Disponibilité</legend>
                <label><input v-model="enStock" type="checkbox" name="disponibilite" value="stock"><span>En stock</span></label>
                <label><input v-model="retraitJour" type="checkbox" name="disponibilite" value="retrait-jour"><span>Retrait à l’accueil aujourd’hui</span></label>
            </fieldset>
            <button class="btq-filtres__reinitialiser" type="button" @click="reinitialiserFiltres">Réinitialiser les filtres</button>
        </aside>

        <ul class="btq-grille" data-cascade="40">
            <li v-for="p in fichesPage" :key="p.id" class="btq-fiche" :class="{ 'est-epuise': p.epuise }">
                <button class="btq-image btq-fiche__image" type="button" @click="ui.article = { id: p.id }"><span aria-hidden="true">◌ IMAGE</span><span class="visuellement-cache">Voir l’article : {{ p.nom }}</span></button>
                <p class="btq-fiche__rayon">{{ libelleRayon(p.rayon) }}</p>
                <h3 class="btq-fiche__nom"><button type="button" @click="ui.article = { id: p.id }">{{ p.nom }}</button></h3>
                <p class="btq-fiche__prix">{{ p.epuise ? 'Épuisé' : (p.variantes?.options.some((o) => o.prix) ? 'dès ' : '') + eurosCourt(p.prix) }}</p>
                <button v-if="!p.epuise" class="btq-fiche__acheter" type="button" @click="acheter(p.id)">Acheter<span class="visuellement-cache"> : {{ p.nom }}</span></button>
                <button v-else class="btq-fiche__acheter" type="button" @click="alerte(p.id)">{{ envies.alertes.includes(p.id) ? 'Alerte activée ✓' : 'Me prévenir' }}<span class="visuellement-cache"> : {{ p.nom }}</span></button>
            </li>
            <li v-if="!resultats.length" class="btq-grille__vide">
                <p>Aucun article ne correspond à ces filtres.</p>
                <button class="bouton-contour" type="button" @click="reinitialiserFiltres">Voir tous les articles</button>
            </li>
        </ul>

        <nav v-if="nbPages > 1" class="btq-pagination" aria-label="Pages du catalogue">
            <button type="button" :disabled="page === 1" aria-label="Page précédente" @click="allerPage(page - 1)">‹</button>
            <button v-for="n in nbPages" :key="n" type="button" :aria-current="n === page ? 'page' : undefined" @click="allerPage(n)">{{ n }}</button>
            <button type="button" :disabled="page === nbPages" aria-label="Page suivante" @click="allerPage(page + 1)">›</button>
        </nav>
    </section>

    <section id="rayon-peluches" class="btq-peluches" aria-labelledby="titre-peluches">
        <img class="btq-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-centre btq-peluches__sur"><span aria-hidden="true">✦&nbsp;&nbsp; </span>Rayon I · Les compagnons<span aria-hidden="true"> &nbsp;&nbsp;✦</span></p>
        <h2 id="titre-peluches" class="btq-titre btq-centre btq-peluches__titre">Deux peluches pour voyager</h2>

        <article v-for="(peluche, i) in peluches" :key="peluche.id" class="btq-peluche" :style="{ left: i ? '732px' : '96px' }" :aria-labelledby="`peluche-${peluche.id}`">
            <div class="btq-image btq-peluche__image" role="img" :aria-label="peluche.image"><span aria-hidden="true">◌&nbsp; IMAGE · {{ peluche.image }}</span></div>
            <p class="btq-peluche__sur">Peluche officielle</p>
            <h3 :id="`peluche-${peluche.id}`" class="btq-peluche__nom">{{ peluche.nom }}</h3>
            <p class="btq-peluche__meta">{{ peluche.meta }}</p>
            <p class="btq-peluche__texte">{{ peluche.texte }}</p>
            <fieldset class="btq-peluche__couleurs">
                <legend>Couleur de la tenue</legend>
                <label v-for="couleur in couleurs" :key="couleur.id" :style="{ '--teinte': couleur.teinte }">
                    <input type="radio" :name="`couleur-${peluche.id}`" :value="couleur.id" v-model="couleurPeluche[peluche.id]">
                    <span class="visuellement-cache">{{ couleur.nom }}</span>
                </label>
            </fieldset>
            <p class="btq-peluche__prix">{{ peluche.prix }}</p>
            <button class="bouton-dore btq-peluche__bouton" type="button" @click="acheter(`peluche-${peluche.id}`, couleurs.find((c) => c.id === couleurPeluche[peluche.id]).nom)">Ajouter au panier<span class="visuellement-cache"> : peluche {{ peluche.nom }}</span></button>
            <button class="btq-peluche__liste" type="button" :aria-pressed="String(envies.produits.includes(`peluche-${peluche.id}`))" @click="envie(`peluche-${peluche.id}`, `Peluche ${peluche.nom}`)"><span aria-hidden="true">{{ envies.produits.includes(`peluche-${peluche.id}`) ? '♥ ' : '♡ ' }}</span>{{ envies.produits.includes(`peluche-${peluche.id}`) ? 'Dans ma liste' : 'Ajouter à ma liste' }}<span class="visuellement-cache"> : peluche {{ peluche.nom }}</span></button>
        </article>

        <img class="btq-peluches__mascotte" src="/images/boutique/mascotte-uranie-salut.webp" alt="Uranie, la mascotte du dôme, fait coucou" width="150" height="163">
    </section>

    <section id="rayon-maquettes" class="btq-etagere" aria-labelledby="titre-etagere">
        <div class="btq-voile btq-voile--violet" aria-hidden="true"></div>
        <img class="btq-etagere__planche" style="top: 980px" src="/images/boutique/etagere.svg" alt="" aria-hidden="true">
        <img class="btq-etagere__planche" style="top: 1690px" src="/images/boutique/etagere.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-etagere__sur"><span aria-hidden="true">✦&nbsp; </span>Rayon II · Fabriqué pour le dôme</p>
        <h2 id="titre-etagere" class="btq-titre btq-etagere__titre">L’étagère des merveilles</h2>
        <p class="btq-etagere__intro">Nos objets exclusifs, dessinés pour le Dôme Uranie. Faites-les tourner : chaque pièce existe en maquette 3D.</p>

        <article v-for="produit in produits3d" :key="produit.id" class="btq-produit" :class="produit.classe" :aria-labelledby="`produit-${produit.id}`">
            <div class="btq-produit__visionneuse" @mousemove="incliner" @mouseleave="redresser">
                <Transition name="fondu-vue" mode="out-in">
                    <div :key="vueDe(produit.id)" class="btq-image btq-produit__image" role="img" :aria-label="`Maquette 3D : ${produit.nom}, vue ${vueDe(produit.id) + 1}`"><span aria-hidden="true">◌&nbsp; CAPTURE 3D · glisser « {{ produit.fichier }} »</span></div>
                </Transition>
                <template v-if="produit.miniatures">
                    <button v-for="n in 2" :key="n" class="btq-image btq-produit__miniature" :class="[`btq-produit__miniature--${n}`, { 'est-active': vueDe(produit.id) === n - 1 }]" type="button"
                            :aria-pressed="String(vueDe(produit.id) === n - 1)" @click="choisirVue(produit.id, n - 1)"><span class="visuellement-cache">Vue {{ n }}</span></button>
                </template>
                <p class="btq-produit__badge"><span aria-hidden="true">⟲ </span>Maquette 3D</p>
            </div>
            <p class="btq-produit__categorie">{{ produit.categorie }}</p>
            <h3 :id="`produit-${produit.id}`" class="btq-produit__nom">{{ produit.nom }}</h3>
            <p class="btq-produit__texte">{{ produit.texte }}</p>
            <p class="btq-produit__prix">{{ produit.prix }}</p>
            <button class="bouton-dore btq-produit__bouton" type="button" @click="acheter(idsProduits3d[produit.id])">Ajouter<span class="visuellement-cache"> : {{ produit.nom }}</span></button>
            <a class="btq-produit__lien" href="#">Voir la maquette 3D<span class="visuellement-cache"> : {{ produit.nom }}</span>&nbsp; <span aria-hidden="true">↗</span></a>
        </article>
    </section>

    <section id="rayon-carte-du-ciel" ref="sectionCarte" class="btq-carte" aria-labelledby="titre-carte-perso">
        <div class="btq-voile btq-voile--sarcelle" aria-hidden="true"></div>
        <img class="btq-frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-centre btq-carte__sur"><span aria-hidden="true">✦&nbsp;&nbsp; </span>Rayon III · L’atelier des ciels<span aria-hidden="true"> &nbsp;&nbsp;✦</span></p>
        <h2 id="titre-carte-perso" class="btq-titre btq-centre btq-carte__titre">Le ciel d’un moment précieux</h2>
        <p class="btq-carte__intro">Une naissance, un mariage, une rencontre : choisissez la date et le lieu, nous imprimons le ciel exact de cet instant dans un cadre art nouveau.</p>

        <figure class="btq-exemples">
            <div class="btq-exemple btq-exemple--1"><div class="btq-image" role="img" aria-label="Exemple : ciel d’un mariage à Paris"><span aria-hidden="true">◌&nbsp; CAPTURE · glisser « carte-ciel-1.jpg »</span></div></div>
            <div class="btq-exemple btq-exemple--2"><div class="btq-image" role="img" aria-label="Exemple : ciel d’une naissance à Lyon"><span aria-hidden="true">◌&nbsp; CAPTURE · glisser « carte-ciel-2.jpg »</span></div></div>
            <div class="btq-exemple btq-exemple--3"><div class="btq-image" role="img" aria-label="Exemple : ciel d’un voyage à La Réunion"><span aria-hidden="true">◌&nbsp; CAPTURE · glisser « carte-ciel-3.jpg »</span></div></div>
            <figcaption>Trois exemples : mariage à Paris, naissance à Lyon, voyage à La Réunion.</figcaption>
        </figure>

        <form class="btq-configurateur" method="post" @submit.prevent="ajouterCarte">
            <h3 class="btq-configurateur__titre">Composez votre affiche</h3>

            <fieldset>
                <legend>L’occasion</legend>
                <div class="filtres">
                    <label v-for="o in occasions" :key="o"><input type="radio" name="occasion" :value="o" v-model="occasion"> {{ o }}</label>
                </div>
            </fieldset>

            <div class="btq-configurateur__ligne">
                <div class="champ" style="width: 150px"><label for="carte-date">Date</label><input id="carte-date" v-model="carteDate" name="date" type="text"></div>
                <div class="champ" style="width: 100px"><label for="carte-heure">Heure</label><input id="carte-heure" v-model="carteHeure" name="heure" type="text"></div>
                <div class="champ" style="width: 220px"><label for="carte-lieu">Lieu</label><input id="carte-lieu" v-model="carteLieu" name="lieu" type="text"></div>
            </div>
            <div class="champ"><label for="carte-titre">Titre et dédicace</label><input id="carte-titre" v-model="carteDedicace" name="dedicace" type="text" maxlength="80"></div>

            <fieldset>
                <legend>Palette</legend>
                <div class="btq-palettes">
                    <label v-for="p in palettes" :key="p.id" :style="{ '--teinte': p.teinte }"><input type="radio" name="palette" :value="p.id" v-model="palette"> {{ p.nom }}</label>
                </div>
            </fieldset>

            <fieldset>
                <legend>Format</legend>
                <div class="filtres">
                    <label v-for="f in formats" :key="f.id"><input type="radio" name="format" :value="f.id" v-model="format"> {{ f.libelle }}</label>
                    <label><input type="checkbox" name="cadre" v-model="cadre"> Avec cadre art nouveau · + 35 €</label>
                </div>
            </fieldset>

            <label class="btq-interrupteur"><input type="checkbox" role="switch" name="noms_constellations" v-model="nomsConstellations"> Afficher le nom des constellations</label>

            <div class="btq-configurateur__total">
                <p aria-live="polite"><span class="visuellement-cache">Total : </span>{{ totalCarte }} €</p>
                <button class="bouton-dore" type="submit">Ajouter au panier</button>
            </div>
            <p class="btq-configurateur__note">Positions des étoiles calculées pour la date, l’heure et le lieu choisis. Impression sous 5 jours.</p>
        </form>
    </section>

    <section id="rayon-petits-pirates" class="btq-pirates" aria-labelledby="titre-petits-pirates">
        <img class="btq-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-pirates__sur"><span aria-hidden="true">✦&nbsp; </span>Rayon IV · Pour les petits pirates</p>
        <h2 id="titre-petits-pirates" class="btq-titre btq-pirates__titre">Le coffre des moussaillons</h2>

        <article class="btq-diplome" aria-labelledby="titre-diplome">
            <div class="btq-image btq-diplome__image" role="img" aria-label="Diplôme imprimé du Petit Pirate de l’espace, papier épais crème, sceau de cire"><span aria-hidden="true">◌&nbsp; IMAGE · Diplôme imprimé du Petit Pirate de l’espace, papier épais crème, sceau de cire</span></div>
            <div class="btq-diplome__voile" aria-hidden="true"></div>
            <img class="btq-diplome__cadenas" src="/images/boutique/cadenas.svg" alt="" aria-hidden="true">
            <p class="btq-diplome__sur">À débloquer en jouant</p>
            <h3 id="titre-diplome" class="btq-diplome__titre">Le vrai diplôme de Petit Pirate</h3>
            <p class="btq-diplome__texte">Imprimé sur papier épais avec un sceau doré, il se débloque quand les 4 mini-jeux de l’espace enfants sont terminés.</p>
            <progress class="btq-diplome__progression" max="4" :value="nbBadges">{{ nbBadges }} sur 4</progress>
            <p class="btq-diplome__etat">{{ nbBadges }} jeu{{ nbBadges > 1 ? 'x' : '' }} sur 4 terminé{{ nbBadges > 1 ? 's' : '' }} · 12 €</p>
            <button v-if="nbBadges === 4" class="bouton-dore btq-diplome__bouton" type="button" @click="acheter('diplome-imprime')">Commander le diplôme</button>
            <RouterLink v-else class="bouton-contour btq-diplome__bouton" to="/enfants#jeux">Finir les jeux&nbsp; <span aria-hidden="true">→</span></RouterLink>
        </article>

        <ul class="btq-articles">
            <li v-for="(article, i) in articlesPirates" :key="article.nom" class="btq-article" :style="{ top: `${260 + i * 260}px` }">
                <div class="btq-image btq-article__image" role="img" :aria-label="article.image"><span aria-hidden="true">◌&nbsp; IMAGE · {{ article.image }}</span></div>
                <h3 class="btq-article__nom">{{ article.nom }}</h3>
                <p class="btq-article__texte">{{ article.texte }}</p>
                <p class="btq-article__prix">{{ article.prix }}</p>
                <button class="bouton-dore btq-article__bouton" type="button" @click="acheter(idsPirates[article.nom])">Ajouter<span class="visuellement-cache"> : {{ article.nom }}</span></button>
            </li>
        </ul>
    </section>

    <section id="rayon-affiches" class="btq-affiches" aria-labelledby="titre-affiches">
        <div class="btq-voile btq-voile--prune" aria-hidden="true"></div>
        <img class="btq-coin btq-coin--gauche" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
        <img class="btq-coin btq-coin--droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-centre btq-affiches__sur"><span aria-hidden="true">✦&nbsp;&nbsp; </span>Rayon V · Éditions d’artistes<span aria-hidden="true"> &nbsp;&nbsp;✦</span></p>
        <h2 id="titre-affiches" class="btq-titre btq-centre btq-affiches__titre">Affiches en série limitée</h2>
        <p class="btq-affiches__intro">Chaque saison, un artiste de la région réinterprète le ciel du dôme. Tirages numérotés et signés, imprimés en sérigraphie.</p>

        <ul class="btq-affiches__liste">
            <li v-for="(affiche, i) in affiches" :key="affiche.nom" class="btq-affiche" :class="{ 'btq-affiche--epuisee': affiche.epuisee }"
                :style="{ left: `${96 + i * 424}px`, top: i === 1 ? '356px' : '380px' }">
                <div class="btq-affiche__cadre" aria-hidden="true"></div>
                <div class="btq-image btq-affiche__image" role="img" :aria-label="affiche.image"><span aria-hidden="true">◌&nbsp; IMAGE · {{ affiche.image }}</span></div>
                <p class="btq-affiche__tirage">{{ affiche.tirage }}</p>
                <p class="btq-affiche__artiste">{{ affiche.artiste }}</p>
                <h3 class="btq-affiche__nom">{{ affiche.nom }}</h3>
                <template v-if="!affiche.epuisee">
                    <p class="btq-affiche__prix">{{ affiche.prix }}</p>
                    <button class="bouton-dore btq-affiche__bouton" type="button" @click="acheter(idsAffiches[affiche.nom])">Ajouter<span class="visuellement-cache"> : {{ affiche.nom }}</span></button>
                </template>
                <button v-else class="bouton-contour btq-affiche__prevenir" type="button" @click="alerte('affiche-uranie')">{{ envies.alertes.includes('affiche-uranie') ? 'C’est noté, vous serez prévenu·e ✓' : 'Être prévenu·e de la prochaine édition' }}</button>
            </li>
        </ul>
    </section>

    <section id="rayon-experiences" class="btq-experiences" aria-labelledby="titre-experiences">
        <img class="btq-separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <p class="btq-sur btq-experiences__sur"><span aria-hidden="true">✦&nbsp; </span>Rayon VI · À offrir autrement</p>
        <h2 id="titre-experiences" class="btq-titre btq-experiences__titre">Des expériences à offrir</h2>

        <article class="btq-seance" aria-labelledby="titre-seance">
            <div class="btq-image btq-seance__image" role="img" aria-label="Enfants sous le dôme avec gâteau aux bougies-étoiles, ciel projeté au-dessus"><span aria-hidden="true">◌&nbsp; IMAGE · Enfants sous le dôme avec gâteau aux bougies-étoiles, ciel projeté au-dessus</span></div>
            <p class="btq-seance__sur">Carte cadeau · Anniversaire</p>
            <h3 id="titre-seance" class="btq-seance__titre">Une séance privée sous le dôme</h3>
            <p class="btq-seance__texte">Le dôme rien que pour vous : séance contée de 45 min, prénom écrit dans les étoiles, goûter sur la terrasse. Jusqu’à 20 invités.</p>
            <p class="btq-seance__prix">à partir de 220 €</p>
            <button class="bouton-dore btq-seance__offrir" type="button" @click="acheter('seance-privee')">Offrir une séance</button>
            <a class="bouton-contour btq-seance__plus" href="/famille-et-groupes">En savoir plus<span class="visuellement-cache"> sur les séances privées</span></a>
        </article>

        <article class="btq-lunettes" aria-labelledby="titre-lunettes">
            <img class="btq-lunettes__picto" src="/images/boutique/eclipse.svg" alt="" aria-hidden="true">
            <p class="btq-lunettes__badge">En préparation</p>
            <h3 id="titre-lunettes" class="btq-lunettes__titre">Lunettes d’observation solaire</h3>
            <p class="btq-lunettes__texte">Pour l’éclipse partielle du 2 août 2027. Mise en vente quand les modèles auront été vérifiés et certifiés pour l’observation du Soleil.</p>
            <button class="bouton-contour btq-lunettes__bouton" type="button" @click="alerte('lunettes')">{{ envies.alertes.includes('lunettes') ? 'C’est noté ✓' : 'Me prévenir de la sortie' }}</button>
        </article>

        <ul class="btq-services">
            <li v-for="(service, i) in services" :key="service.titre" class="btq-service" :style="{ left: `${96 + i * 317}px` }">
                <span class="btq-service__icone" aria-hidden="true">{{ service.icone }}</span>
                <strong class="btq-service__titre">{{ service.titre }}</strong>
                <span class="btq-service__texte">{{ service.texte }}</span>
            </li>
        </ul>
    </section>
</template>
