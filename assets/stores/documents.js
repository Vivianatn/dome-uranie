/* Documents générés dans le navigateur (facture, devis) : fichier HTML imprimable téléchargé. */
import { euros } from './stockage'
import { libelleMoyen } from './panier'
import { LANGUES, langue, locale, traduire, traduireMessage } from '../composables/useLangue'

const echapper = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const texte = (v) => echapper(traduire(v))
const message = (modele, ...valeurs) => echapper(traduireMessage(modele, ...valeurs))

function telecharger(nom, html) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: nom })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const gabarit = (titre, corps) => `<!doctype html><html lang="${locale.value}" dir="${LANGUES.find((l) => l.code === langue.value).rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${titre}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;color:#151b38}h1{font-weight:600}table{width:100%;border-collapse:collapse;margin:24px 0}
td,th{padding:8px;border-bottom:1px solid #ddd;text-align:start}td:last-child,th:last-child{text-align:end}.total td{font-weight:700;border-top:2px solid #151b38}
.note{color:#666;font-size:13px}@media print{button{display:none}}</style></head><body>
<p><strong>${texte('URANIE · Planétarium')}</strong><br>142 Chemin des Marmottes, Chalet L’Édelweiss, 73400 Ugine</p>${corps}
<button onclick="print()">${texte('Imprimer')}</button></body></html>`

export function telechargerFacture(cmd) {
  const lignes = cmd.lignes.map((l) => `<tr><td>${texte(l.nom)}<br><small>${texte(l.detail ?? '')}</small></td><td>${l.type === 'produit' ? `× ${l.quantite}` : message(l.nbPlaces === 1 ? '# place' : '# places', l.nbPlaces)}</td><td>${euros(l.prix * l.quantite)}</td></tr>`).join('')
  const t = cmd.totaux
  const titre = message('Facture ¤', cmd.numero)
  const corps = `<h1>${titre}</h1>
<p>${texte('Date :')} ${new Date(cmd.date).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' })}<br>
${texte('Client :')} ${echapper(cmd.client.prenom)} ${echapper(cmd.client.nom)} · ${echapper(cmd.client.email)}</p>
<table><thead><tr><th>${texte('Article')}</th><th>${texte('Quantité')}</th><th>${texte('Montant')}</th></tr></thead><tbody>${lignes}
${t.livraison ? `<tr><td>${texte('Livraison')}</td><td></td><td>${euros(t.livraison)}</td></tr>` : ''}
${t.remise ? `<tr><td>${texte('Remise')}</td><td></td><td>− ${euros(t.remise)}</td></tr>` : ''}
<tr class="total"><td>${texte('Total TTC')}</td><td></td><td>${euros(t.total)}</td></tr></tbody></table>
<p>${message('Payé par ¤.', traduire(libelleMoyen(cmd.moyen)))}</p><p class="note">${texte('Document de démonstration généré par le site, sans valeur comptable.')}</p>`
  telecharger(`facture-${cmd.numero}.html`, gabarit(titre, corps))
}

export function telechargerDevis(d) {
  const titre = message('Devis ¤', d.numero)
  const corps = `<h1>${titre}</h1>
<p>${texte('Établissement :')} ${echapper(d.etablissement)}<br>${texte('Contact :')} ${echapper(d.prenom)} ${echapper(d.nom)} · ${echapper(d.email)}</p>
<table><thead><tr><th>${texte('Prestation')}</th><th>${texte('Quantité')}</th><th>${texte('Montant')}</th></tr></thead><tbody>
${d.lignes.map((l) => `<tr><td>${texte(l.libelle)}</td><td>${l.quantite}</td><td>${euros(l.montant)}</td></tr>`).join('')}
<tr class="total"><td>${texte('Total estimé TTC')}</td><td></td><td>${euros(d.total)}</td></tr></tbody></table>
<p>${message('Date souhaitée : ¤.', d.date || traduire('à convenir'))} ${texte('Accompagnateurs : gratuits (1 pour 8 élèves en maternelle, 1 pour 12 au-delà).')}</p>
<p class="note">${texte('Devis estimatif de démonstration. Le devis définitif est envoyé sous 48 h ouvrées.')}</p>`
  telecharger(`devis-${d.numero}.html`, gabarit(titre, corps))
}
