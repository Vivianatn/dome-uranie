<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Pages du compte : structure seule pour l'instant, les formulaires ne sont pas encore traités.
class CompteController extends AbstractController
{
    #[Route('/connexion', name: 'connexion')]
    public function connexion(): Response
    {
        return $this->render('compte/connexion.html.twig');
    }

    #[Route('/creer-un-compte', name: 'creer_compte')]
    public function creerCompte(): Response
    {
        return $this->render('compte/creer-un-compte.html.twig');
    }

    #[Route('/mon-compte', name: 'profil')]
    public function profil(): Response
    {
        return $this->render('compte/profil.html.twig');
    }

    #[Route('/mon-compte/achats', name: 'achats')]
    public function achats(): Response
    {
        return $this->render('compte/achats.html.twig');
    }

    #[Route('/panier', name: 'panier')]
    public function panier(): Response
    {
        return $this->render('compte/panier.html.twig');
    }
}
