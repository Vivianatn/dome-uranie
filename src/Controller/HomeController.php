<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class HomeController extends VuePageController
{
    #[Route('/', name: 'home')]
    public function index(): Response
    {
        return $this->renderVuePage('home');
    }

    // Exemple d'API appelée par Vue (voir assets/App.vue)
    #[Route('/api/hello', name: 'api_hello')]
    public function hello(): JsonResponse
    {
        return $this->json(['message' => 'Bienvenue au Dôme Uranie (réponse de Symfony)']);
    }
}
