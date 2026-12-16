<script setup>
import { useRouter } from 'vue-router'
import { utilisateur, initiales, deconnecter } from '../../stores/compte.js'

defineProps({ actif: { type: String, default: 'profil' } })
const router = useRouter()
function sortir() { deconnecter(); router.push('/connexion') }
</script>

<template>
    <nav class="menu-client" aria-label="Espace client">
        <div class="menu-client__utilisateur">
            <span class="menu-client__avatar" aria-hidden="true">{{ initiales || '✦' }}</span>
            <p>
                <strong class="menu-client__nom">{{ utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : 'Invité·e' }}</strong><br>
                <span class="menu-client__depuis">{{ utilisateur ? (utilisateur.role === 'admin' ? 'Équipe du dôme' : `Membre depuis ${utilisateur.depuis}`) : 'Non connecté·e' }}</span>
            </p>
        </div>
        <ul>
            <li><RouterLink data-icone="☾" to="/mon-compte" :aria-current="actif === 'profil' ? 'page' : null" active-class="" exact-active-class="">Mon profil</RouterLink></li>
            <li><a data-icone="✦" href="/mon-compte#reservations-titre">Mes réservations</a></li>
            <li><RouterLink data-icone="◇" to="/mon-compte/achats" :aria-current="actif === 'achats' ? 'page' : null" active-class="" exact-active-class="">Mes achats</RouterLink></li>
            <li><a data-icone="⚓" href="/mon-compte#famille-titre">Badges des moussaillons</a></li>
            <li><a data-icone="✧" href="/mon-compte#preferences-titre">Préférences</a></li>
            <li><RouterLink data-icone="◐" to="/accessibilite">Accessibilité</RouterLink></li>
            <li><a data-icone="↩" href="/connexion" @click.prevent="sortir">Se déconnecter</a></li>
        </ul>
    </nav>
</template>
