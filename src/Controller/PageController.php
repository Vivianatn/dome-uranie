<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Pages d'information et pages légales (contenu statique).
class PageController extends VuePageController
{
    #[Route('/infos-pratiques', name: 'infos_pratiques')]
    public function infosPratiques(): Response
    {
        return $this->renderVuePage('infos_pratiques');
    }

    #[Route('/ciel-du-mois', name: 'ciel_du_mois')]
    public function cielDuMois(): Response
    {
        return $this->renderVuePage('ciel_du_mois');
    }

    #[Route('/calendrier', name: 'calendrier')]
    public function calendrier(): Response
    {
        return $this->renderVuePage('calendrier');
    }

    #[Route('/contact', name: 'contact')]
    public function contact(): Response
    {
        return $this->renderVuePage('contact');
    }

    #[Route('/faq', name: 'faq')]
    public function faq(): Response
    {
        return $this->renderVuePage('faq');
    }

    #[Route('/accessibilite', name: 'accessibilite')]
    public function accessibilite(): Response
    {
        return $this->renderVuePage('accessibilite');
    }

    #[Route('/confidentialite', name: 'confidentialite')]
    public function confidentialite(): Response
    {
        return $this->renderVuePage('confidentialite');
    }

    #[Route('/cookies', name: 'cookies')]
    public function cookies(): Response
    {
        return $this->renderVuePage('cookies');
    }

    #[Route('/mentions-legales', name: 'mentions_legales')]
    public function mentionsLegales(): Response
    {
        return $this->renderVuePage('mentions_legales');
    }

    #[Route('/cgv', name: 'cgv')]
    public function cgv(): Response
    {
        return $this->renderVuePage('cgv');
    }
}
