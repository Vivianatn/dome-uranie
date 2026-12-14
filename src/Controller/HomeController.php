<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class HomeController extends AbstractController
{
    #[Route('/', name: 'home')]
    public function index(): Response
    {
        return $this->render('home.html.twig');
    }

    // Exemple d'API appelée par Vue (voir assets/App.vue)
    #[Route('/api/hello', name: 'api_hello')]
    public function hello(): JsonResponse
    {
        return $this->json(['message' => 'Bienvenue au Dôme Uranie (réponse de Symfony)']);
    }
}
