<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                        <li aria-current="page">Informations pratiques</li>
        </ol>
    </nav>
    <h1 id="titre-page">Informations pratiques</h1>
    <p class="en-tete-page__intro">Horaires, tarifs, accès et accessibilité du bâtiment : tout pour venir au dôme sereinement.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="infos-pratiques" aria-label="Horaires, tarifs et accès">
        <section class="carte" aria-labelledby="titre-horaires">
            <p class="sur-titre">Horaires</p>
            <h2 id="titre-horaires">Saison d’hiver</h2>
            <dl class="liste-valeurs">
                <div><dt>Lundi</dt><dd>Fermé</dd></div>
                <div><dt>Mardi – Mercredi</dt><dd>14 h – 20 h</dd></div>
                <div><dt>Jeudi – Vendredi</dt><dd>14 h – 23 h</dd></div>
                <div><dt>Samedi</dt><dd>10 h – 23 h</dd></div>
                <div><dt>Dimanche</dt><dd>10 h – 19 h</dd></div>
            </dl>
            <p class="note">Fermeture exceptionnelle les 24, 25 et 31 décembre.</p>
        </section>

        <section class="carte" aria-labelledby="titre-tarifs">
            <p class="sur-titre">Tarifs</p>
            <h2 id="titre-tarifs">Séances sous le dôme</h2>
            <dl class="liste-valeurs">
                <div><dt>Plein tarif</dt><dd>10 €</dd></div>
                <div><dt>Réduit (12 – 25 ans, étudiants)</dt><dd>8 €</dd></div>
                <div><dt>Enfant (3 – 11 ans)</dt><dd>6 €</dd></div>
                <div><dt>Moins de 3 ans</dt><dd>Gratuit</dd></div>
                <div><dt>Pass famille (2 + 2)</dt><dd>28 €</dd></div>
            </dl>
            <p class="note">Accompagnateur d’une personne handicapée : gratuit.</p>
        </section>

        <section class="carte" aria-labelledby="titre-acces">
            <p class="sur-titre">Adresse</p>
            <h2 id="titre-acces">Venir au dôme</h2>
            <address>
                Dôme Uranie<br>
                142 Chemin des Marmottes<br>
                Chalet L’Édelweiss · 73400 Ugine
            </address>
                        <div class="carte-situation" role="img" aria-label="Plan de situation du Dôme Uranie">
                <span aria-hidden="true">◌ CARTE · plan de situation</span>
            </div>
            <ul class="liste-icones">
                <li><span aria-hidden="true">◉</span> Bus ligne 2, arrêt « Observatoire » à 5 min</li>
                <li><span aria-hidden="true">◎</span> Parking gratuit de 60 places, dont 4 PMR</li>
                <li><span aria-hidden="true">✦</span> Arceaux vélos devant l’entrée</li>
            </ul>
        </section>
    </section>

        <section class="plan-batiment" aria-labelledby="titre-se-deplacer">
        <p class="sur-titre"><span aria-hidden="true">✦&nbsp;</span> Accessibilité physique</p>
        <h2 id="titre-se-deplacer">Se déplacer dans le dôme</h2>

                <figure class="plan-batiment__schema" aria-labelledby="titre-legende">
            <ul>
                <li class="espace espace--salle-calme">Salle calme <span class="repere">4</span></li>
                <li class="espace espace--toilettes">Toilettes <span class="repere">1</span></li>
                <li class="espace espace--dome">Salle du dôme <span class="repere">2</span></li>
                <li class="espace espace--boutique">Boutique</li>
                <li class="espace espace--atelier">Atelier</li>
                <li class="espace espace--accueil">Accueil · billetterie <span class="repere">3</span></li>
                <li class="espace espace--terrasse">Terrasse d’observation <span class="repere">5</span></li>
                <li class="espace espace--entree">Entrée <span class="repere">6</span></li>
            </ul>
        </figure>

        <section class="carte plan-batiment__legende" aria-labelledby="titre-legende">
            <p class="sur-titre">Sur le plan</p>
            <h3 id="titre-legende">Équipements accessibles</h3>
            <ol>
                <li><strong>Toilettes adaptées</strong> Au rez-de-chaussée, à côté de l’atelier.</li>
                <li><strong>6 places fauteuil</strong> Au premier rang de la salle du dôme, avec un siège accompagnateur.</li>
                <li><strong>Boucle magnétique</strong> À l’accueil et dans toute la salle.</li>
                <li><strong>Salle calme</strong> Pour faire une pause au calme, lumière douce.</li>
                <li><strong>Ascenseur</strong> Accès à la terrasse d’observation.</li>
                <li><strong>Prêt de fauteuils et cannes-sièges</strong> Gratuit, à demander à l’accueil.</li>
            </ol>
            <p class="plan-batiment__note">Tout le bâtiment est de plain-pied, sauf la terrasse (ascenseur). Les chiens guides et d’assistance sont les bienvenus.</p>
        </section>
    </section>
</template>
