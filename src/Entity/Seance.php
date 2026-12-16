<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Séance ou activité de la billetterie, avec ses tarifs en centimes (libellé => prix). */
#[ORM\Entity]
class Seance
{
    #[ORM\Id, ORM\Column(length: 60)]
    public string $id;

    #[ORM\Column(length: 120)]
    public string $titre;

    /** @var array<string, int> */
    #[ORM\Column(type: Types::JSON)]
    public array $tarifs = [];

    public function __construct(string $id)
    {
        $this->id = $id;
    }
}
