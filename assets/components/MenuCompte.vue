<script setup>
import { useRouter } from 'vue-router'
import Fenetre from './Fenetre.vue'
import { deconnecter, estAdmin, estConnecte, utilisateur } from '../stores/compte'
import { annoncer } from '../stores/panier'

defineProps({ ouvert: Boolean })
const emit = defineEmits(['fermer'])
const router = useRouter()

function aller(chemin) {
  emit('fermer')
  router.push(chemin)
}
function quitter() {
  deconnecter()
  annoncer('Vous êtes déconnecté·e.')
  emit('fermer')
  router.push('/')
}
</script>

<template>
  <Fenetre :ouvert="ouvert" variante="panneau" etiquette="Mon compte" @fermer="emit('fermer')">
    <p class="fenetre__sur">Mon compte</p>
    <template v-if="!estConnecte">
      <h2 class="fenetre__titre">Rejoins l’équipage</h2>
      <button class="bouton-dore fenetre__action" type="button" @click="aller('/connexion')">Se connecter</button>
      <button class="bouton-contour fenetre__action" type="button" @click="aller('/creer-un-compte')">S’inscrire</button>
      <p class="fenetre__note">Option « admin » disponible dans le formulaire de connexion.</p>
      <hr class="fenetre__filet">
      <p class="fenetre__sur fenetre__sur--petit">Une fois connecté·e</p>
      <p class="menu-compte__espace">Espace utilisateur <span aria-hidden="true">→</span></p>
      <p class="fenetre__note">Historique de commandes et réservations</p>
    </template>
    <template v-else>
      <h2 class="fenetre__titre">Bonjour {{ utilisateur.prenom }}</h2>
      <p v-if="estAdmin" class="fenetre__note">Accès équipe du dôme</p>
      <ul class="menu-compte__liens">
        <li><button type="button" @click="aller('/mon-compte')">Espace utilisateur <span aria-hidden="true">→</span></button><span>Profil, billets et préférences</span></li>
        <li><button type="button" @click="aller('/mon-compte/achats')">Mes achats <span aria-hidden="true">→</span></button><span>Historique de commandes et réservations</span></li>
      </ul>
      <hr class="fenetre__filet">
      <button class="fenetre__lien fenetre__lien--gauche" type="button" @click="quitter">Se déconnecter</button>
    </template>
  </Fenetre>
</template>
