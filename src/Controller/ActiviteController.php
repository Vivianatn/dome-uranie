<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Pages des publics (adultes, ados, enfants, familles, scolaires) : structure seule pour l'instant.
class ActiviteController extends VuePageController
{
    #[Route('/adultes', name: 'adultes')]
    public function adultes(): Response
    {
        return $this->renderVuePage('adultes');
    }

    #[Route('/ados', name: 'ados')]
    public function ados(): Response
    {
        return $this->renderVuePage('ados');
    }

    #[Route('/enfants', name: 'enfants')]
    public function enfants(): Response
    {
        return $this->renderVuePage('enfants');
    }

    #[Route('/enfants/{jeu}', name: 'jeu', requirements: ['jeu' => 'constellations|systeme-solaire|memory|familles-d-etoiles'])]
    public function jeu(string $jeu): Response
    {
        return $this->renderVuePage('jeu_'.str_replace(['-d-etoiles', '-'], ['', '_'], $jeu));
    }

    #[Route('/famille-et-groupes', name: 'famille')]
    public function famille(): Response
    {
        return $this->renderVuePage('famille');
    }

    #[Route('/enseignants', name: 'enseignants')]
    public function enseignants(): Response
    {
        return $this->renderVuePage('enseignants');
    }
}
