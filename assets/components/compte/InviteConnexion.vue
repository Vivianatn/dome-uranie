<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
    <section class="carte invite-connexion" aria-labelledby="invite-titre">
        <p class="sur-titre">Espace client</p>
        <h2 id="invite-titre">Connecte-toi pour retrouver ton espace</h2>
        <p class="carte__texte">Billets, achats, badges des moussaillons et préférences : tout est rangé ici, sur cet appareil.</p>
        <div class="formulaire__actions">
            <RouterLink class="bouton-dore" :to="`/connexion?retour=${encodeURIComponent(route.fullPath)}`">Se connecter</RouterLink>
            <RouterLink class="bouton-contour" to="/creer-un-compte">Créer un compte</RouterLink>
        </div>
    </section>
</template>
