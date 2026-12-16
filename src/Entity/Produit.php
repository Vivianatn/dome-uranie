<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Article de la boutique. Les prix sont en centimes ; ceux des variantes aussi. */
#[ORM\Entity]
class Produit
{
    #[ORM\Id, ORM\Column(length: 60)]
    public string $id;

    #[ORM\Column(length: 120)]
    public string $nom;

    #[ORM\Column(length: 30)]
    public string $rayon;

    #[ORM\Column]
    public int $prix;

    /** @var array{titre: string, options: list<array{libelle: string, prix?: int}>}|null */
    #[ORM\Column(type: Types::JSON, nullable: true)]
    public ?array $variantes = null;

    #[ORM\Column]
    public bool $epuise = false;

    #[ORM\Column]
    public bool $horsCatalogue = false;

    public function __construct(string $id)
    {
        $this->id = $id;
    }

    /** Prix unitaire de la variante choisie, ou null si la variante n'existe pas. */
    public function prixPour(?string $variante): ?int
    {
        if (!$this->variantes) {
            return $variante === null || $variante === '' ? $this->prix : null;
        }
        foreach ($this->variantes['options'] as $option) {
            if ($option['libelle'] === $variante) {
                return $option['prix'] ?? $this->prix;
            }
        }
        return null;
    }
}
