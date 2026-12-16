<script setup>
import { locale } from '../composables/useLangue'
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import MenuClient from '../components/compte/MenuClient.vue'
import InviteConnexion from '../components/compte/InviteConnexion.vue'
import ChampNombre from '../components/ChampNombre.vue'
import { session, utilisateur, estAdmin, modifierCompte, changerMotDePasse, supprimerCompte, robustesse, LIBELLES_ROBUSTESSE } from '../stores/compte.js'
import { historique, chargerCommandes } from '../stores/panier.js'
import { api } from '../stores/api.js'
import { euros } from '../stores/stockage.js'
import { jeux } from '../stores/accessibilite.js'

const router = useRouter()
const infos = reactive({ prenom: '', nom: '', email: '', telephone: '', adresse: '' })
watch(utilisateur, (u) => { if (u) Object.assign(infos, { prenom: u.prenom, nom: u.nom, email: u.email, telephone: u.telephone, adresse: u.adresse }) }, { immediate: true })
const messageInfos = ref('')
async function enregistrer() {
  if (!infos.prenom.trim() || !infos.nom.trim()) { messageInfos.value = 'Le prénom et le nom sont obligatoires.'; return }
  const r = await modifierCompte({ prenom: infos.prenom, nom: infos.nom, telephone: infos.telephone, adresse: infos.adresse })
  messageInfos.value = r.erreur || 'Modifications enregistrées ✓'
}
const enregistrerPreferences = () => modifierCompte({ preferences: { ...utilisateur.value.preferences } })

/* Mot de passe */
const mdpOuvert = ref(false)
const mdp = reactive({ ancien: '', nouveau: '', confirmation: '' })
const mdpMessage = ref('')
const mdpScore = computed(() => robustesse(mdp.nouveau))
async function validerMdp() {
  if (mdp.nouveau !== mdp.confirmation) { mdpMessage.value = 'Les deux mots de passe ne correspondent pas.'; return }
  const r = await changerMotDePasse(mdp.ancien, mdp.nouveau)
  mdpMessage.value = r.erreur || 'Mot de passe modifié ✓'
  if (r.ok) { Object.assign(mdp, { ancien: '', nouveau: '', confirmation: '' }); mdpOuvert.value = false }
}

/* Billets à venir : lignes « billet » des commandes de ce compte */
watch(() => utilisateur.value?.email, (e) => { if (e) { void chargerCommandes(); if (estAdmin.value) void chargerAdmin() } }, { immediate: true })
const billets = computed(() => {
  return historique.commandes
    .flatMap((c) => c.lignes.filter((l) => l.type === 'billet').map((l) => ({ ...l, numero: c.numero })))
})
const billetOuvert = ref(null)

/* Moussaillons */
const nbBadges = computed(() => jeux.badges.length)
const nouvelEnfant = reactive({ prenom: '', age: '' })
const ajoutOuvert = ref(false)
async function ajouterEnfant() {
  const age = parseInt(nouvelEnfant.age, 10)
  if (!nouvelEnfant.prenom.trim() || !(age >= 0 && age < 18)) return
  await modifierCompte({ enfants: [...utilisateur.value.enfants, { prenom: nouvelEnfant.prenom.trim(), age }] })
  Object.assign(nouvelEnfant, { prenom: '', age: '' })
  ajoutOuvert.value = false
}
const retirerEnfant = (i) => modifierCompte({ enfants: utilisateur.value.enfants.filter((_, j) => j !== i) })

/* Suppression */
const confirmerSuppression = ref(false)
async function supprimer() { await supprimerCompte(); router.push('/') }

/* Tableau de bord de l'équipe du dôme */
const admin = ref(null)
async function chargerAdmin() { const r = await api('/admin'); if (!r.erreur) admin.value = r }
const dateCourte = (d) => new Date(d).toLocaleDateString(locale.value, { day: 'numeric', month: 'short' })
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                            <li><a href="/mon-compte">Mon compte</a></li>
                        <li aria-current="page">Mon profil</li>
        </ol>
    </nav>
    <h1 id="titre-page">Espace Client</h1>
    <p class="en-tete-page__intro">Gérez vos informations, vos réservations et vos préférences en un seul endroit.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="espace-client">
        <MenuClient actif="profil" />

        <div class="espace-client__contenu">
            <InviteConnexion v-if="session.pret && !utilisateur" />
            <template v-else-if="utilisateur">
            <section v-if="admin" class="carte tableau-equipe" aria-labelledby="equipe-titre">
                <p class="sur-titre">Équipe du dôme</p>
                <h2 id="equipe-titre">Tableau de bord</h2>
                <dl class="tableau-equipe__chiffres">
                    <div><dt>Commandes</dt><dd>{{ admin.chiffres.commandes }}</dd></div>
                    <div><dt>Chiffre d’affaires</dt><dd>{{ euros(admin.chiffres.chiffreAffaires) }}</dd></div>
                    <div><dt>Comptes</dt><dd>{{ admin.chiffres.comptes }}</dd></div>
                    <div><dt>Devis</dt><dd>{{ admin.chiffres.devis }}</dd></div>
                    <div><dt>Abonnés</dt><dd>{{ admin.chiffres.abonnes }}</dd></div>
                    <div><dt>Messages</dt><dd>{{ admin.chiffres.messages }}</dd></div>
                </dl>
                <h3>Dernières commandes</h3>
                <ul class="tableau-equipe__liste">
                    <li v-for="c in admin.commandes" :key="c.numero"><span>{{ c.numero }} · {{ c.client }}</span><span>{{ dateCourte(c.date) }} · {{ euros(c.total) }}</span></li>
                    <li v-if="!admin.commandes.length">Aucune commande.</li>
                </ul>
                <h3>Demandes de devis</h3>
                <ul class="tableau-equipe__liste">
                    <li v-for="d in admin.devis" :key="d.numero"><span>{{ d.numero }} · {{ d.etablissement }}</span><span><a :href="`mailto:${d.email}`">{{ d.email }}</a> · {{ euros(d.total) }}</span></li>
                    <li v-if="!admin.devis.length">Aucune demande.</li>
                </ul>
                <h3>Derniers messages</h3>
                <ul class="tableau-equipe__liste">
                    <li v-for="(m, i) in admin.messages" :key="i"><span>{{ m.type }} · <a :href="`mailto:${m.email}`">{{ m.email }}</a></span><span>{{ dateCourte(m.date) }}</span></li>
                    <li v-if="!admin.messages.length">Aucun message.</li>
                </ul>
            </section>
            <section class="carte" aria-labelledby="reservations-titre">
                <p class="sur-titre">À venir</p>
                <h2 id="reservations-titre">Vos prochaines séances</h2>
                <ul v-if="billets.length" class="billets carte__liste">
                    <li v-for="b in billets" :key="b.cle" class="billet">
                        <span class="billet__qr" aria-hidden="true">QR</span>
                        <div class="billet__infos">
                            <p class="billet__date">{{ b.date }} · {{ b.horaire }}</p>
                            <h3>{{ b.nom }}</h3>
                            <p class="meta">{{ b.places.map((p) => `${p.quantite} × ${p.libelle.toLowerCase()}`).join(' · ') }}</p>
                            <p v-if="billetOuvert === b.cle" class="meta">Billet n° {{ b.numero }}-{{ b.cle.slice(-4) }} · à présenter à l’accueil du dôme.</p>
                        </div>
                        <button class="bouton-contour" type="button" :aria-expanded="billetOuvert === b.cle" @click="billetOuvert = billetOuvert === b.cle ? null : b.cle">{{ billetOuvert === b.cle ? 'Masquer' : 'Voir le billet' }}<span class="visuellement-cache"> « {{ b.nom }} »</span></button>
                    </li>
                </ul>
                <p v-else class="carte__texte">Aucune séance réservée pour l’instant. <RouterLink to="/billetterie">Réserver une séance →</RouterLink></p>
            </section>

            <section class="carte" aria-labelledby="infos-titre">
                <p class="sur-titre">Mon profil</p>
                <h2 id="infos-titre">Informations personnelles</h2>
                <form class="formulaire" method="post" @submit.prevent="enregistrer">
                    <div class="formulaire__ligne">
                        <div class="champ">
                            <label for="profil-prenom">Prénom</label>
                            <input id="profil-prenom" v-model="infos.prenom" name="prenom" type="text" autocomplete="given-name" required>
                        </div>
                        <div class="champ">
                            <label for="profil-nom">Nom</label>
                            <input id="profil-nom" v-model="infos.nom" name="nom" type="text" autocomplete="family-name" required>
                        </div>
                    </div>
                    <div class="formulaire__ligne">
                        <div class="champ">
                            <label for="profil-email">Adresse e-mail</label>
                            <input id="profil-email" v-model="infos.email" name="email" type="email" autocomplete="email" readonly aria-describedby="profil-email-aide">
                            <p id="profil-email-aide" class="champ__aide">Identifiant du compte, non modifiable.</p>
                        </div>
                        <div class="champ">
                            <label for="profil-tel">Téléphone</label>
                            <input id="profil-tel" v-model="infos.telephone" name="telephone" type="tel" placeholder="06 00 00 00 00" autocomplete="tel">
                        </div>
                    </div>
                    <div class="champ">
                        <label for="profil-adresse">Adresse de livraison</label>
                        <input id="profil-adresse" v-model="infos.adresse" name="adresse" type="text" placeholder="12 rue des Étoiles, 73400 Ugine" autocomplete="street-address">
                    </div>
                    <p class="champ__aide" role="status">{{ messageInfos }}</p>
                    <div class="formulaire__actions">
                        <button class="bouton-dore" type="submit">Enregistrer les modifications</button>
                        <button class="bouton-contour" type="button" :aria-expanded="mdpOuvert" aria-controls="profil-mdp" @click="mdpOuvert = !mdpOuvert">Changer mon mot de passe</button>
                    </div>
                </form>
                <form v-show="mdpOuvert" id="profil-mdp" class="formulaire" method="post" @submit.prevent="validerMdp">
                    <div class="champ"><label for="mdp-ancien">Mot de passe actuel</label><input id="mdp-ancien" v-model="mdp.ancien" type="password" autocomplete="current-password" required></div>
                    <div class="formulaire__ligne">
                        <div class="champ"><label for="mdp-nouveau">Nouveau mot de passe</label><input id="mdp-nouveau" v-model="mdp.nouveau" type="password" autocomplete="new-password" minlength="12" required>
                            <p class="champ__aide">{{ mdp.nouveau ? LIBELLES_ROBUSTESSE[mdpScore] : '12 caractères, une majuscule, un chiffre et un symbole.' }}</p></div>
                        <div class="champ"><label for="mdp-confirmation">Confirmer</label><input id="mdp-confirmation" v-model="mdp.confirmation" type="password" autocomplete="new-password" required></div>
                    </div>
                    <div class="formulaire__actions"><button class="bouton-dore" type="submit">Valider le nouveau mot de passe</button></div>
                </form>
                <p v-if="mdpMessage" class="champ__aide" role="status">{{ mdpMessage }}</p>
            </section>

            <section class="carte" aria-labelledby="famille-titre">
                <p class="sur-titre">Ma famille</p>
                <h2 id="famille-titre">Les moussaillons du foyer</h2>
                <p class="carte__texte">Ajoutez vos enfants pour retrouver leurs badges et leur diplôme de Petit Pirate.</p>
                <div class="enfants-foyer">
                    <ul class="enfants-liste">
                        <li v-for="(e, i) in utilisateur.enfants" :key="i" class="enfant">
                            <span class="enfant__icone" aria-hidden="true">⚓</span>
                            <p><strong>{{ e.prenom }} · {{ e.age }} an{{ e.age > 1 ? 's' : '' }}</strong><span>{{ nbBadges }} badge{{ nbBadges > 1 ? 's' : '' }} sur 4</span></p>
                            <button class="lien-bouton" type="button" @click="retirerEnfant(i)">Retirer<span class="visuellement-cache"> {{ e.prenom }}</span></button>
                        </li>
                    </ul>
                    <form v-if="ajoutOuvert" class="formulaire formulaire__ligne" @submit.prevent="ajouterEnfant">
                        <div class="champ"><label for="enfant-prenom">Prénom</label><input id="enfant-prenom" v-model="nouvelEnfant.prenom" type="text" required></div>
                        <div class="champ"><label for="enfant-age">Âge</label><ChampNombre id="enfant-age" v-model="nouvelEnfant.age" :min="0" :max="17" libelle="l’âge" required /></div>
                        <button class="bouton-dore" type="submit">Ajouter</button>
                    </form>
                    <button v-else class="bouton-contour" type="button" @click="ajoutOuvert = true">+ Ajouter un enfant</button>
                </div>
            </section>

            <section class="carte" aria-labelledby="preferences-titre">
                <p class="sur-titre">Préférences</p>
                <h2 id="preferences-titre">Ce que vous recevez</h2>
                <form class="formulaire" method="post" @submit.prevent>
                    <label class="interrupteur">
                        <input v-model="utilisateur.preferences.newsletter" name="newsletter" type="checkbox" role="switch" @change="enregistrerPreferences" aria-describedby="pref-newsletter">
                        <span><strong>La lettre céleste</strong><span class="interrupteur__aide" id="pref-newsletter">Une fois par mois.</span></span>
                    </label>
                    <label class="interrupteur">
                        <input v-model="utilisateur.preferences.rappels" name="rappels" type="checkbox" role="switch" @change="enregistrerPreferences" aria-describedby="pref-rappels">
                        <span><strong>Rappels avant mes séances</strong><span class="interrupteur__aide" id="pref-rappels">La veille, par e-mail.</span></span>
                    </label>
                    <label class="interrupteur">
                        <input v-model="utilisateur.preferences.alertes" name="alertes" type="checkbox" role="switch" @change="enregistrerPreferences" aria-describedby="pref-alertes">
                        <span><strong>Alertes phénomènes célestes</strong><span class="interrupteur__aide" id="pref-alertes">Éclipses, pluies d’étoiles, passages de l’ISS.</span></span>
                    </label>
                    <label class="interrupteur">
                        <input v-model="utilisateur.preferences.offres" name="offres" type="checkbox" role="switch" @change="enregistrerPreferences" aria-describedby="pref-offres">
                        <span><strong>Offres de la boutique</strong><span class="interrupteur__aide" id="pref-offres">Nouveautés et éditions limitées.</span></span>
                    </label>
                </form>
            </section>

            <div class="zone-sensible">
                <template v-if="!confirmerSuppression">
                    <button class="lien-bouton" type="button" @click="confirmerSuppression = true">Supprimer mon compte</button>
                    <p>Vos données personnelles seront effacées. Les factures sont conservées (obligation légale).</p>
                </template>
                <template v-else>
                    <p role="alert"><strong>Supprimer définitivement le compte ?</strong></p>
                    <div class="formulaire__actions">
                        <button class="bouton-dore" type="button" @click="supprimer">Oui, supprimer</button>
                        <button class="bouton-contour" type="button" @click="confirmerSuppression = false">Annuler</button>
                    </div>
                </template>
            </div>
            </template>
        </div>
    </section>
</template>
