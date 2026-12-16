<?php

namespace App\Service;

use App\Entity\Commande;
use App\Entity\Produit;
use App\Entity\Seance;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Construit une commande à partir du panier envoyé par le navigateur.
 * Seuls les identifiants, variantes et quantités sont repris : tous les prix sont relus en base.
 */
class Caisse
{
    public const FRAIS_LIVRAISON = 490;
    public const SUPPLEMENT_CADRE = 3500;
    private const CODES_PROMO = ['URANIE10' => ['taux' => 0.10], 'ETOILES5' => ['montant' => 500]];
    private const MOYENS = ['carte', 'pass-culture', 'carte-cadeau'];

    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    /** @throws \InvalidArgumentException message lisible pour le client */
    public function construire(array $panier): Commande
    {
        $lignes = [];
        $totalArticles = 0;
        $totalBillets = 0;
        $nbArticles = 0;
        $nbPlaces = 0;

        foreach (\array_slice($panier['lignes'] ?? [], 0, 50) as $l) {
            if (($l['type'] ?? '') === 'produit') {
                $produit = $this->em->find(Produit::class, (string) ($l['id'] ?? ''));
                if (!$produit || $produit->epuise) {
                    throw new \InvalidArgumentException('Un article du panier n’est plus disponible.');
                }
                $variante = isset($l['variante']) ? (string) $l['variante'] : null;
                $prix = $produit->prixPour($variante);
                if ($prix === null) {
                    throw new \InvalidArgumentException("La variante choisie pour « {$produit->nom} » n’existe pas.");
                }
                if ($produit->id === 'carte-ciel' && !empty($l['cadre'])) {
                    $prix += self::SUPPLEMENT_CADRE;
                }
                $quantite = max(1, min(99, (int) ($l['quantite'] ?? 1)));
                $lignes[] = [
                    'cle' => substr((string) ($l['cle'] ?? uniqid()), 0, 300), 'type' => 'produit', 'id' => $produit->id, 'nom' => $produit->nom,
                    'variante' => $variante, 'detail' => mb_substr((string) ($l['detail'] ?? $variante ?? ''), 0, 500),
                    'cadre' => !empty($l['cadre']), 'prix' => $prix / 100, 'quantite' => $quantite,
                ];
                $totalArticles += $prix * $quantite;
                $nbArticles += $quantite;
            } elseif (($l['type'] ?? '') === 'billet') {
                $seance = $this->em->find(Seance::class, (string) ($l['seance'] ?? ''));
                if (!$seance) {
                    throw new \InvalidArgumentException('Une séance du panier n’existe plus.');
                }
                $places = [];
                $montant = 0;
                $nb = 0;
                foreach ($l['places'] ?? [] as $p) {
                    $libelle = (string) ($p['libelle'] ?? '');
                    $quantite = max(0, min(50, (int) ($p['quantite'] ?? 0)));
                    if ($quantite === 0) {
                        continue;
                    }
                    if (!\array_key_exists($libelle, $seance->tarifs)) {
                        throw new \InvalidArgumentException("Tarif « {$libelle} » inconnu pour « {$seance->titre} ».");
                    }
                    $places[] = ['libelle' => $libelle, 'prix' => $seance->tarifs[$libelle] / 100, 'quantite' => $quantite];
                    $montant += $seance->tarifs[$libelle] * $quantite;
                    $nb += $libelle === 'Pass famille' ? 4 * $quantite : $quantite;
                }
                if (!$places) {
                    continue;
                }
                $date = mb_substr((string) ($l['date'] ?? ''), 0, 60);
                $horaire = mb_substr((string) ($l['horaire'] ?? ''), 0, 20);
                $lignes[] = [
                    'cle' => substr((string) ($l['cle'] ?? uniqid()), 0, 60), 'type' => 'billet', 'seance' => $seance->id, 'nom' => $seance->titre,
                    'date' => $date, 'horaire' => $horaire, 'places' => $places, 'nbPlaces' => $nb, 'prix' => $montant / 100, 'quantite' => 1,
                    'detail' => implode(' · ', array_filter([$date, $horaire, implode(', ', array_map(static fn ($p) => $p['quantite'].' '.mb_strtolower($p['libelle']), $places))])),
                ];
                $totalBillets += $montant;
                $nbPlaces += $nb;
            }
        }
        if (!$lignes) {
            throw new \InvalidArgumentException('Le panier est vide.');
        }

        $reception = $nbArticles ? (($panier['reception'] ?? '') === 'livraison' ? 'livraison' : 'retrait') : null;
        $livraison = $reception === 'livraison' ? self::FRAIS_LIVRAISON : 0;
        $base = $totalArticles + $totalBillets;
        $code = strtoupper(trim((string) ($panier['promo'] ?? '')));
        $promo = self::CODES_PROMO[$code] ?? null;
        $remise = $promo ? min($base, isset($promo['taux']) ? (int) round($base * $promo['taux']) : $promo['montant']) : 0;
        $total = max(0, $base + $livraison - $remise);

        $c = $panier['coordonnees'] ?? [];
        $client = [];
        foreach (['prenom', 'nom', 'email', 'telephone', 'adresse', 'codePostal', 'ville'] as $champ) {
            $client[$champ] = mb_substr(trim((string) ($c[$champ] ?? '')), 0, 180);
        }
        $client['email'] = mb_strtolower($client['email']);
        if ($client['prenom'] === '' || $client['nom'] === '' || !filter_var($client['email'], \FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('Coordonnées incomplètes.');
        }
        if ($reception === 'livraison' && ($client['adresse'] === '' || !preg_match('/^\d{5}$/', $client['codePostal']) || $client['ville'] === '')) {
            throw new \InvalidArgumentException('Adresse de livraison incomplète.');
        }
        $moyen = \in_array($panier['moyen'] ?? '', self::MOYENS, true) ? $panier['moyen'] : 'carte';

        $commande = new Commande();
        $commande->lignes = $lignes;
        $commande->client = $client;
        $commande->email = $client['email'];
        $commande->reception = $reception;
        $commande->moyen = $moyen;
        $commande->total = $total;
        $commande->statut = $nbArticles ? 'preparation' : 'payee';
        $commande->codeRetrait = $reception === 'retrait' ? self::code('ABCDEFGHJKLMNPQRSTUVWXYZ', 1).self::code('23456789', 1).self::code('ABCDEFGHJKLMNPQRSTUVWXYZ', 1).' – '.self::code('23456789', 2) : null;
        $commande->totaux = [
            'articles' => $totalArticles / 100, 'billets' => $totalBillets / 100, 'livraison' => $livraison / 100,
            'remise' => $remise / 100, 'total' => $total / 100, 'nbArticles' => $nbArticles, 'nbPlaces' => $nbPlaces, 'promo' => $remise ? $code : null,
        ];

        return $commande;
    }

    private static function code(string $alphabet, int $n): string
    {
        $s = '';
        for ($i = 0; $i < $n; ++$i) {
            $s .= $alphabet[random_int(0, \strlen($alphabet) - 1)];
        }
        return $s;
    }
}
