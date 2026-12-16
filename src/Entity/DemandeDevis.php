<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class DemandeDevis
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    public ?int $id = null;

    #[ORM\Column(length: 20, unique: true)]
    public string $numero = '';

    #[ORM\Column(length: 180)]
    public string $email;

    #[ORM\Column(length: 160)]
    public string $etablissement;

    /** Formulaire complet et lignes du devis recalculées */
    #[ORM\Column(type: Types::JSON)]
    public array $donnees = [];

    /** Total estimé en centimes */
    #[ORM\Column]
    public int $total = 0;

    #[ORM\Column]
    public \DateTimeImmutable $creeLe;

    public function __construct()
    {
        $this->creeLe = new \DateTimeImmutable();
    }
}
