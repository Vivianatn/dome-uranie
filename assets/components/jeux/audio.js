/* Sons et lecture à voix haute pour les jeux enfants (sans fichier audio). */
import { ref } from 'vue'
import { locale, traduire } from '../../composables/useLangue'

export const sonActif = ref(true)
let contexte = null

/* Petite mélodie : type 'bon' (deux notes montantes), 'faux' (note grave), 'gagne' (arpège) */
export function son(type) {
  if (!sonActif.value || typeof window === 'undefined') return
  try {
    contexte ??= new (window.AudioContext || window.webkitAudioContext)()
    const notes = { bon: [660, 880], faux: [220], gagne: [523, 659, 784, 1047] }[type] ?? [440]
    notes.forEach((f, i) => {
      const o = contexte.createOscillator()
      const g = contexte.createGain()
      const t = contexte.currentTime + i * 0.12
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
      o.connect(g).connect(contexte.destination)
      o.start(t)
      o.stop(t + 0.32)
    })
  } catch { /* audio indisponible */ }
}

/* Lecture à voix haute dans la langue active, si le navigateur dispose d'une voix. */
export const lectureEnCours = ref(false)
export function lire(texte) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const s = window.speechSynthesis
  if (s.speaking) { s.cancel(); lectureEnCours.value = false; return }
  const u = new SpeechSynthesisUtterance(traduire(texte))
  u.lang = locale.value === 'fr' ? 'fr-FR' : locale.value
  u.rate = 0.95
  u.pitch = 1.1
  const voix = s.getVoices().find((v) => v.lang?.toLowerCase() === u.lang.toLowerCase())
  if (voix) u.voice = voix
  u.onend = u.onerror = () => { lectureEnCours.value = false }
  lectureEnCours.value = true
  s.speak(u)
}
export function arreterLecture() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  lectureEnCours.value = false
}
