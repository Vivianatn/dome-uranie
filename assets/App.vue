<script setup>
import { ref, onMounted } from 'vue'

const message = ref('Chargement…')

onMounted(async () => {
  try {
    const res = await fetch('/api/hello')
    message.value = (await res.json()).message
  } catch {
    message.value = "Impossible de joindre l'API Symfony"
  }
})
</script>

<template>
  <main>
    <h1>Dôme Uranie</h1>
    <p>{{ message }}</p>
  </main>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0b1026;
  color: #e8ecff;
}
main {
  max-width: 800px;
  margin: 4rem auto;
  padding: 0 1rem;
}
</style>
