<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Pages du compte : structure seule pour l'instant, les formulaires ne sont pas encore traités.
class CompteController extends VuePageController
{
    #[Route('/connexion', name: 'connexion')]
    public function connexion(): Response
    {
        return $this->renderVuePage('connexion');
    }

    #[Route('/creer-un-compte', name: 'creer_compte')]
    public function creerCompte(): Response
    {
        return $this->renderVuePage('creer_compte');
    }

    #[Route('/mon-compte', name: 'profil')]
    public function profil(): Response
    {
        return $this->renderVuePage('profil');
    }

    #[Route('/mon-compte/achats', name: 'achats')]
    public function achats(): Response
    {
        return $this->renderVuePage('achats');
    }

    #[Route('/panier/coordonnees', name: 'commande_coordonnees')]
    public function commandeCoordonnees(): Response
    {
        return $this->renderVuePage('commande_coordonnees');
    }

    #[Route('/panier/paiement', name: 'commande_paiement')]
    public function commandePaiement(): Response
    {
        return $this->renderVuePage('commande_paiement');
    }

    #[Route('/panier/confirmation', name: 'commande_confirmation')]
    public function commandeConfirmation(): Response
    {
        return $this->renderVuePage('commande_confirmation');
    }

    #[Route('/panier', name: 'panier')]
    public function panier(): Response
    {
        return $this->renderVuePage('panier');
    }
}
