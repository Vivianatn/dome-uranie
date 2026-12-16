<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Messages reçus par les formulaires simples : contact, lettre céleste, alertes de stock… */
#[ORM\Entity]
#[ORM\Index(fields: ['type', 'creeLe'])]
class Message
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    public ?int $id = null;

    #[ORM\Column(length: 30)]
    public string $type;

    #[ORM\Column(length: 180)]
    public string $email;

    #[ORM\Column(type: Types::JSON)]
    public array $donnees = [];

    #[ORM\Column(length: 255)]
    public string $page = '';

    #[ORM\Column]
    public \DateTimeImmutable $creeLe;

    public function __construct(string $type, string $email)
    {
        $this->type = $type;
        $this->email = $email;
        $this->creeLe = new \DateTimeImmutable();
    }
}
