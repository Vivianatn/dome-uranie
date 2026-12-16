<?php

namespace App\Controller;

use App\Entity\Commande;
use App\Entity\DemandeDevis;
use App\Entity\Message;
use App\Entity\Utilisateur;
use App\Service\Caisse;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\SessionInterface;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

/**
 * API JSON du site. L'identité est gardée dans la session Symfony (cookie HttpOnly, SameSite=Lax).
 * Toute requête qui modifie quelque chose doit porter l'en-tête « X-Uranie: 1 » : un autre site ne peut pas
 * l'ajouter sans autorisation CORS, ce qui protège contre les requêtes forgées (CSRF).
 */
#[Route('/api')]
class ApiController
{
    private const CLE_UTILISATEUR = 'utilisateur_id';
    private const CLE_COMMANDES = 'commandes_invite';

    public function __construct(private readonly EntityManagerInterface $em, private readonly CacheInterface $cache)
    {
    }

    /* ---------- Session et comptes ---------- */

    #[Route('/session', methods: ['GET'])]
    public function session(Request $requete): JsonResponse
    {
        return new JsonResponse(['utilisateur' => $this->utilisateur($requete)?->versTableau()]);
    }

    #[Route('/inscription', methods: ['POST'])]
    public function inscription(Request $requete): JsonResponse
    {
        $d = $this->donnees($requete);
        $email = mb_strtolower(trim((string) ($d['email'] ?? '')));
        $prenom = trim((string) ($d['prenom'] ?? ''));
        $nom = trim((string) ($d['nom'] ?? ''));
        $mdp = (string) ($d['motDePasse'] ?? '');
        if ($prenom === '' || $nom === '' || mb_strlen($prenom) > 80 || mb_strlen($nom) > 80) {
            return $this->erreur('Indiquez votre prénom et votre nom.');
        }
        if (!filter_var($email, \FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 180) {
            return $this->erreur('Adresse e-mail invalide.');
        }
        if (!self::motDePasseRobuste($mdp)) {
            return $this->erreur('Le mot de passe doit faire 12 caractères minimum, avec une majuscule, un chiffre et un symbole.');
        }
        if ($this->em->getRepository(Utilisateur::class)->findOneBy(['email' => $email])) {
            return $this->erreur('Un compte existe déjà avec cette adresse. Connectez-vous.', 409);
        }
        $u = new Utilisateur($email, $prenom, $nom);
        $u->motDePasse = password_hash($mdp, \PASSWORD_DEFAULT);
        $prefs = \is_array($d['preferences'] ?? null) ? $d['preferences'] : [];
        foreach ($u->preferences as $cle => $valeur) {
            $u->preferences[$cle] = (bool) ($prefs[$cle] ?? $valeur);
        }
        $this->em->persist($u);
        $this->em->flush();
        $this->ouvrirSession($requete, $u, true);

        return new JsonResponse(['utilisateur' => $u->versTableau()], 201);
    }

    #[Route('/connexion', methods: ['POST'])]
    public function connexion(Request $requete): JsonResponse
    {
        $d = $this->donnees($requete);
        $email = mb_strtolower(trim((string) ($d['email'] ?? '')));

        // 10 essais par quart d'heure et par adresse IP
        $cle = 'connexion_'.hash('xxh3', (string) $requete->getClientIp());
        $essais = $this->cache->get($cle, static function (ItemInterface $item) { $item->expiresAfter(900); return 0; });
        if ($essais >= 10) {
            return $this->erreur('Trop de tentatives. Réessayez dans quelques minutes.', 429);
        }

        $u = $this->em->getRepository(Utilisateur::class)->findOneBy(['email' => $email]);
        if (!$u || !password_verify((string) ($d['motDePasse'] ?? ''), $u->motDePasse)) {
            $this->cache->delete($cle);
            $this->cache->get($cle, static function (ItemInterface $item) use ($essais) { $item->expiresAfter(900); return $essais + 1; });
            return $this->erreur('Adresse e-mail ou mot de passe incorrect.', 401);
        }
        if (!empty($d['admin']) && $u->role !== 'admin') {
            return $this->erreur('Ce compte n’a pas d’accès administrateur.', 403);
        }
        if (password_needs_rehash($u->motDePasse, \PASSWORD_DEFAULT)) {
            $u->motDePasse = password_hash((string) $d['motDePasse'], \PASSWORD_DEFAULT);
            $this->em->flush();
        }
        $this->cache->delete($cle);
        $this->ouvrirSession($requete, $u, !empty($d['souvenir']));

        return new JsonResponse(['utilisateur' => $u->versTableau()]);
    }

    #[Route('/deconnexion', methods: ['POST'])]
    public function deconnexion(Request $requete): JsonResponse
    {
        $this->donnees($requete);
        $requete->getSession()->invalidate();

        return new JsonResponse(['ok' => true]);
    }

    #[Route('/compte', methods: ['PATCH'])]
    public function modifierCompte(Request $requete): JsonResponse
    {
        $u = $this->exigerUtilisateur($requete);
        $d = $this->donnees($requete);
        foreach (['prenom' => 80, 'nom' => 80, 'telephone' => 30, 'adresse' => 255] as $champ => $max) {
            if (\array_key_exists($champ, $d)) {
                $valeur = trim((string) $d[$champ]);
                if (($champ === 'prenom' || $champ === 'nom') && $valeur === '') {
                    return $this->erreur('Le prénom et le nom sont obligatoires.');
                }
                $u->$champ = mb_substr($valeur, 0, $max);
            }
        }
        if (\is_array($d['preferences'] ?? null)) {
            $prefs = $u->preferences;
            foreach ($prefs as $cle => $valeur) {
                $prefs[$cle] = (bool) ($d['preferences'][$cle] ?? $valeur);
            }
            $u->preferences = $prefs;
        }
        if (\is_array($d['enfants'] ?? null)) {
            $u->enfants = array_values(array_map(
                static fn ($e) => ['prenom' => mb_substr(trim((string) ($e['prenom'] ?? '')), 0, 40), 'age' => max(0, min(17, (int) ($e['age'] ?? 0)))],
                array_filter(\array_slice($d['enfants'], 0, 12), static fn ($e) => \is_array($e) && trim((string) ($e['prenom'] ?? '')) !== ''),
            ));
        }
        $this->em->flush();

        return new JsonResponse(['utilisateur' => $u->versTableau()]);
    }

    #[Route('/compte/mot-de-passe', methods: ['POST'])]
    public function changerMotDePasse(Request $requete): JsonResponse
    {
        $u = $this->exigerUtilisateur($requete);
        $d = $this->donnees($requete);
        if (!password_verify((string) ($d['ancien'] ?? ''), $u->motDePasse)) {
            return $this->erreur('Mot de passe actuel incorrect.', 403);
        }
        if (!self::motDePasseRobuste((string) ($d['nouveau'] ?? ''))) {
            return $this->erreur('Le nouveau mot de passe doit faire 12 caractères minimum, avec une majuscule, un chiffre et un symbole.');
        }
        $u->motDePasse = password_hash((string) $d['nouveau'], \PASSWORD_DEFAULT);
        $this->em->flush();
        $requete->getSession()->migrate(true);

        return new JsonResponse(['ok' => true]);
    }

    #[Route('/compte', methods: ['DELETE'])]
    public function supprimerCompte(Request $requete): JsonResponse
    {
        $u = $this->exigerUtilisateur($requete);
        $this->donnees($requete);
        $this->em->remove($u); // les commandes restent (obligation comptable), détachées du compte
        $this->em->flush();
        $requete->getSession()->invalidate();

        return new JsonResponse(['ok' => true]);
    }

    /* ---------- Commandes ---------- */

    #[Route('/commandes', methods: ['GET'])]
    public function commandes(Request $requete): JsonResponse
    {
        $repo = $this->em->getRepository(Commande::class);
        $u = $this->utilisateur($requete);
        $liste = $u
            ? $repo->findBy(['utilisateur' => $u], ['creeLe' => 'DESC'], 100)
            : $repo->findBy(['numero' => $requete->getSession()->get(self::CLE_COMMANDES, [])], ['creeLe' => 'DESC']);

        return new JsonResponse(['commandes' => array_map(static fn (Commande $c) => $c->versTableau(), $liste)]);
    }

    #[Route('/commandes/{numero}', methods: ['GET'])]
    public function commande(Request $requete, string $numero): JsonResponse
    {
        $c = $this->em->getRepository(Commande::class)->findOneBy(['numero' => $numero]);
        $u = $this->utilisateur($requete);
        $autorise = $c && (
            ($u && ($c->utilisateur === $u || $u->role === 'admin'))
            || \in_array($numero, $requete->getSession()->get(self::CLE_COMMANDES, []), true)
        );
        if (!$autorise) {
            return $this->erreur('Commande introuvable.', 404);
        }

        return new JsonResponse(['commande' => $c->versTableau()]);
    }

    #[Route('/commandes', methods: ['POST'])]
    public function passerCommande(Request $requete, Caisse $caisse): JsonResponse
    {
        $d = $this->donnees($requete);
        try {
            $commande = $caisse->construire($d);
        } catch (\InvalidArgumentException $e) {
            return $this->erreur($e->getMessage(), 422);
        }
        // Le paiement est simulé : aucune donnée bancaire n'est reçue ni stockée.
        $commande->utilisateur = $this->utilisateur($requete);
        $this->em->persist($commande);
        $this->em->flush();
        $commande->numero = sprintf('UR-%s-%04d', $commande->creeLe->format('Y'), 418 + $commande->id);
        $this->em->flush();

        $session = $requete->getSession();
        $session->set(self::CLE_COMMANDES, \array_slice([$commande->numero, ...$session->get(self::CLE_COMMANDES, [])], 0, 20));

        return new JsonResponse(['commande' => $commande->versTableau()], 201);
    }

    /* ---------- Demandes de devis (enseignants) ---------- */

    #[Route('/devis', methods: ['POST'])]
    public function devis(Request $requete): JsonResponse
    {
        $d = $this->donnees($requete);
        $email = mb_strtolower(trim((string) ($d['email'] ?? '')));
        $etablissement = trim((string) ($d['etablissement'] ?? ''));
        $eleves = (int) ($d['eleves'] ?? 0);
        $accompagnateurs = max(0, (int) ($d['accompagnateurs'] ?? 0));
        if (!filter_var($email, \FILTER_VALIDATE_EMAIL) || $etablissement === '' || trim((string) ($d['nom'] ?? '')) === '') {
            return $this->erreur('Merci de compléter les champs obligatoires.');
        }
        if ($eleves < 1 || $eleves > 300 || $accompagnateurs > 100) {
            return $this->erreur('Nombre d’élèves ou d’accompagnateurs invalide.');
        }
        if (empty($d['rgpd'])) {
            return $this->erreur('Merci d’accepter le traitement de vos données.');
        }
        $avecAtelier = ($d['formule'] ?? 'seance') !== 'seance';
        $gratuits = min($accompagnateurs, intdiv($eleves, 8));
        $lignes = [['libelle' => 'Séance sous le dôme', 'quantite' => $eleves, 'montant' => $eleves * 6]];
        if ($avecAtelier) {
            $lignes[] = ['libelle' => 'Atelier', 'quantite' => $eleves, 'montant' => $eleves * 4];
        }
        $lignes[] = ['libelle' => "Accompagnateurs ($gratuits gratuit".($gratuits > 1 ? 's' : '').')', 'quantite' => $accompagnateurs, 'montant' => ($accompagnateurs - $gratuits) * 6];
        $total = array_sum(array_column($lignes, 'montant'));

        $devis = new DemandeDevis();
        $devis->email = $email;
        $devis->etablissement = mb_substr($etablissement, 0, 160);
        $devis->donnees = ['formulaire' => self::nettoyer($d), 'lignes' => $lignes];
        $devis->total = $total * 100;
        $this->em->persist($devis);
        $this->em->flush();
        $devis->numero = sprintf('DV-%s-%04d', $devis->creeLe->format('Y'), $devis->id);
        $this->em->flush();

        return new JsonResponse(['devis' => ['numero' => $devis->numero, 'lignes' => $lignes, 'total' => $total]], 201);
    }

    /* ---------- Formulaires simples : contact, lettre céleste, alertes ---------- */

    #[Route('/messages', methods: ['POST'])]
    public function message(Request $requete): JsonResponse
    {
        $d = $this->donnees($requete);
        $type = \in_array($d['type'] ?? '', ['contact', 'newsletter', 'alerte', 'formulaire'], true) ? $d['type'] : 'formulaire';
        $email = mb_strtolower(trim((string) ($d['email'] ?? '')));
        if (!filter_var($email, \FILTER_VALIDATE_EMAIL)) {
            return $this->erreur('Adresse e-mail invalide.');
        }
        $repo = $this->em->getRepository(Message::class);
        if ($type === 'newsletter' && $repo->findOneBy(['type' => 'newsletter', 'email' => $email])) {
            return new JsonResponse(['ok' => true, 'deja' => true]);
        }
        $m = new Message($type, $email);
        $m->donnees = self::nettoyer(\is_array($d['donnees'] ?? null) ? $d['donnees'] : []);
        $m->page = mb_substr((string) ($d['page'] ?? ''), 0, 255);
        $this->em->persist($m);
        $this->em->flush();

        return new JsonResponse(['ok' => true], 201);
    }

    /* ---------- Équipe du dôme ---------- */

    #[Route('/admin', methods: ['GET'])]
    public function admin(Request $requete): JsonResponse
    {
        $u = $this->exigerUtilisateur($requete);
        if ($u->role !== 'admin') {
            throw new HttpException(403, 'Accès réservé à l’équipe.');
        }
        $compter = fn (string $classe, array $criteres = []) => $this->em->getRepository($classe)->count($criteres);
        $commandes = $this->em->getRepository(Commande::class)->findBy([], ['creeLe' => 'DESC'], 10);
        $devis = $this->em->getRepository(DemandeDevis::class)->findBy([], ['creeLe' => 'DESC'], 10);
        $messages = $this->em->getRepository(Message::class)->findBy([], ['creeLe' => 'DESC'], 10);
        $ca = (int) $this->em->createQuery('SELECT COALESCE(SUM(c.total), 0) FROM App\Entity\Commande c')->getSingleScalarResult();

        return new JsonResponse([
            'chiffres' => [
                'commandes' => $compter(Commande::class), 'chiffreAffaires' => $ca / 100, 'comptes' => $compter(Utilisateur::class),
                'devis' => $compter(DemandeDevis::class), 'abonnes' => $compter(Message::class, ['type' => 'newsletter']),
                'messages' => $compter(Message::class, ['type' => 'contact']),
            ],
            'commandes' => array_map(static fn (Commande $c) => ['numero' => $c->numero, 'date' => $c->creeLe->format(\DATE_ATOM), 'client' => $c->client['prenom'].' '.$c->client['nom'], 'total' => $c->total / 100, 'statut' => $c->statut], $commandes),
            'devis' => array_map(static fn (DemandeDevis $d) => ['numero' => $d->numero, 'date' => $d->creeLe->format(\DATE_ATOM), 'etablissement' => $d->etablissement, 'email' => $d->email, 'total' => $d->total / 100], $devis),
            'messages' => array_map(static fn (Message $m) => ['type' => $m->type, 'date' => $m->creeLe->format(\DATE_ATOM), 'email' => $m->email, 'donnees' => $m->donnees], $messages),
        ]);
    }

    /* ---------- Outils ---------- */

    private function donnees(Request $requete): array
    {
        if ($requete->headers->get('X-Uranie') !== '1') {
            throw new HttpException(403, 'Requête refusée.');
        }
        if ($requete->getContent() === '') {
            return [];
        }
        try {
            $d = json_decode($requete->getContent(), true, 16, \JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new HttpException(400, 'JSON invalide.');
        }

        return \is_array($d) ? $d : [];
    }

    private function utilisateur(Request $requete): ?Utilisateur
    {
        if (!$requete->hasSession()) {
            return null;
        }
        $id = $requete->getSession()->get(self::CLE_UTILISATEUR);

        return $id ? $this->em->find(Utilisateur::class, $id) : null;
    }

    private function exigerUtilisateur(Request $requete): Utilisateur
    {
        return $this->utilisateur($requete) ?? throw new HttpException(401, 'Connectez-vous pour continuer.');
    }

    private function ouvrirSession(Request $requete, Utilisateur $u, bool $souvenir): void
    {
        $session = $requete->getSession();
        $commandes = $session->get(self::CLE_COMMANDES, []);
        // Nouvel identifiant de session à chaque connexion (fixation de session) ; 30 jours si « rester connecté·e »
        $session->migrate(true, $souvenir ? 30 * 86400 : null);
        $session->set(self::CLE_UTILISATEUR, $u->id);
        $session->set(self::CLE_COMMANDES, $commandes);
    }

    private function erreur(string $message, int $statut = 400): JsonResponse
    {
        return new JsonResponse(['erreur' => $message], $statut);
    }

    private static function motDePasseRobuste(string $mdp): bool
    {
        return mb_strlen($mdp) >= 12 && mb_strlen($mdp) <= 200 && preg_match('/[A-Z]/', $mdp) && preg_match('/[a-z]/', $mdp)
            && preg_match('/\d/', $mdp) && preg_match('/[^A-Za-z0-9]/', $mdp);
    }

    /** Garde seulement des valeurs simples et courtes (un formulaire, pas un dépôt de fichiers). */
    private static function nettoyer(array $d): array
    {
        $propre = [];
        foreach (\array_slice($d, 0, 40, true) as $cle => $valeur) {
            $cle = mb_substr((string) $cle, 0, 60);
            if (\is_array($valeur)) {
                $propre[$cle] = array_map(static fn ($v) => \is_scalar($v) ? mb_substr((string) $v, 0, 500) : '', \array_slice(array_values($valeur), 0, 10));
            } elseif (\is_scalar($valeur) || $valeur === null) {
                $propre[$cle] = \is_string($valeur) ? mb_substr($valeur, 0, 5000) : $valeur;
            }
        }

        return $propre;
    }
}
