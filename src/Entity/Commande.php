<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Index(fields: ['creeLe'])]
class Commande
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    public ?int $id = null;

    #[ORM\Column(length: 20, unique: true)]
    public string $numero = '';

    #[ORM\ManyToOne, ORM\JoinColumn(onDelete: 'SET NULL')]
    public ?Utilisateur $utilisateur = null;

    #[ORM\Column(length: 180)]
    public string $email;

    /** Lignes recalculées par le serveur (prix en euros pour l'affichage). */
    #[ORM\Column(type: Types::JSON)]
    public array $lignes = [];

    #[ORM\Column(type: Types::JSON)]
    public array $client = [];

    #[ORM\Column(type: Types::JSON)]
    public array $totaux = [];

    /** Total TTC en centimes */
    #[ORM\Column]
    public int $total = 0;

    #[ORM\Column(length: 20, nullable: true)]
    public ?string $reception = null;

    #[ORM\Column(length: 20, nullable: true)]
    public ?string $codeRetrait = null;

    #[ORM\Column(length: 20)]
    public string $moyen;

    #[ORM\Column(length: 20)]
    public string $statut = 'payee';

    #[ORM\Column]
    public \DateTimeImmutable $creeLe;

    public function __construct()
    {
        $this->creeLe = new \DateTimeImmutable();
    }

    public function versTableau(): array
    {
        return [
            'numero' => $this->numero, 'date' => $this->creeLe->format(\DATE_ATOM), 'lignes' => $this->lignes,
            'totaux' => $this->totaux, 'reception' => $this->reception, 'codeRetrait' => $this->codeRetrait,
            'client' => $this->client, 'moyen' => $this->moyen, 'statut' => $this->statut,
        ];
    }
}
