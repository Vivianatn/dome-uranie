<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Billetterie et boutique : structure seule pour l'instant, les formulaires ne sont pas encore traités.
class BoutiqueController extends VuePageController
{
    #[Route('/billetterie', name: 'billetterie')]
    public function billetterie(): Response
    {
        return $this->renderVuePage('billetterie');
    }

    #[Route('/billetterie/confirmation', name: 'billetterie_confirmation')]
    public function confirmation(): Response
    {
        return $this->renderVuePage('billetterie_confirmation');
    }

    #[Route('/boutique', name: 'boutique')]
    public function boutique(): Response
    {
        return $this->renderVuePage('boutique');
    }
}
