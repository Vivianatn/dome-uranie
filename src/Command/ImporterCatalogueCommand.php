<?php

namespace App\Command;

use App\Entity\Produit;
use App\Entity\Seance;
use App\Entity\Utilisateur;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Remplit (ou met à jour) les tables produit et seance depuis assets/data/*.json,
 * source partagée avec le front, et crée le compte de l'équipe s'il manque.
 * Le stock (« épuisé ») déjà réglé en base n'est pas écrasé.
 */
#[AsCommand(name: 'app:catalogue:importer', description: 'Importe le catalogue, les séances et le compte équipe')]
class ImporterCatalogueCommand extends Command
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire('%kernel.project_dir%/assets/data')] private readonly string $dossier,
        #[Autowire('%env(ADMIN_EMAIL)%')] private readonly string $adminEmail,
        #[Autowire('%env(ADMIN_MOT_DE_PASSE)%')] private readonly string $adminMotDePasse,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $centimes = static fn ($euros) => (int) round($euros * 100);

        $produits = json_decode(file_get_contents($this->dossier.'/catalogue.json'), true, flags: \JSON_THROW_ON_ERROR);
        foreach ($produits as $p) {
            $produit = $this->em->find(Produit::class, $p['id']);
            if (!$produit) {
                $produit = new Produit($p['id']);
                $produit->epuise = (bool) ($p['epuise'] ?? false);
                $this->em->persist($produit);
            }
            $produit->nom = $p['nom'];
            $produit->rayon = $p['rayon'];
            $produit->prix = $centimes($p['prix']);
            $produit->horsCatalogue = (bool) ($p['horsCatalogue'] ?? false);
            $produit->variantes = isset($p['variantes']) ? [
                'titre' => $p['variantes']['titre'],
                'options' => array_map(static fn ($o) => isset($o['prix']) ? ['libelle' => $o['libelle'], 'prix' => $centimes($o['prix'])] : ['libelle' => $o['libelle']], $p['variantes']['options']),
            ] : null;
        }

        $seances = json_decode(file_get_contents($this->dossier.'/seances.json'), true, flags: \JSON_THROW_ON_ERROR);
        foreach ($seances as $s) {
            $seance = $this->em->find(Seance::class, $s['id']) ?? new Seance($s['id']);
            $seance->titre = $s['titre'];
            $seance->tarifs = array_map($centimes, $s['tarifs']);
            $this->em->persist($seance);
        }

        if (!$this->em->getRepository(Utilisateur::class)->findOneBy(['email' => $this->adminEmail])) {
            $admin = new Utilisateur($this->adminEmail, 'Équipe', 'du dôme');
            $admin->role = 'admin';
            $admin->motDePasse = password_hash($this->adminMotDePasse, \PASSWORD_DEFAULT);
            $this->em->persist($admin);
            $output->writeln("Compte équipe créé : {$this->adminEmail}");
        }

        $this->em->flush();
        $output->writeln(sprintf('%d produits et %d séances importés.', \count($produits), \count($seances)));

        return Command::SUCCESS;
    }
}
