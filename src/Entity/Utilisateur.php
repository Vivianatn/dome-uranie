<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Utilisateur
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    public ?int $id = null;

    #[ORM\Column(length: 180, unique: true)]
    public string $email;

    #[ORM\Column(length: 255)]
    public string $motDePasse;

    #[ORM\Column(length: 80)]
    public string $prenom;

    #[ORM\Column(length: 80)]
    public string $nom;

    #[ORM\Column(length: 30)]
    public string $telephone = '';

    #[ORM\Column(length: 255)]
    public string $adresse = '';

    #[ORM\Column(length: 20)]
    public string $role = 'client';

    #[ORM\Column(type: Types::JSON)]
    public array $preferences = ['newsletter' => false, 'rappels' => true, 'alertes' => false, 'offres' => false];

    /** @var list<array{prenom: string, age: int}> */
    #[ORM\Column(type: Types::JSON)]
    public array $enfants = [];

    #[ORM\Column]
    public \DateTimeImmutable $creeLe;

    public function __construct(string $email, string $prenom, string $nom)
    {
        $this->email = $email;
        $this->prenom = $prenom;
        $this->nom = $nom;
        $this->creeLe = new \DateTimeImmutable();
    }

    public function versTableau(): array
    {
        return [
            'email' => $this->email, 'prenom' => $this->prenom, 'nom' => $this->nom,
            'telephone' => $this->telephone, 'adresse' => $this->adresse, 'role' => $this->role,
            'depuis' => (int) $this->creeLe->format('Y'), 'preferences' => $this->preferences, 'enfants' => $this->enfants,
        ];
    }
}
