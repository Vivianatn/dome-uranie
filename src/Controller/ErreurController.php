<?php

namespace App\Controller;

use App\EventListener\MaintenanceListener;
use Psr\Log\LoggerInterface;
use Symfony\Component\ErrorHandler\Exception\FlattenException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Pages d'erreur du site (maquettes « Erreurs ») : 404, 403, 500, 503 et hors connexion.
 * Branché comme contrôleur d'erreurs du framework (config/packages/framework.yaml) ;
 * en environnement de développement, /_error/{code} permet de prévisualiser chaque page.
 */
class ErreurController extends VuePageController
{
    public function __construct(private readonly LoggerInterface $logger, private readonly RequestStack $requetes)
    {
    }

    // $exception est une FlattenException lors des aperçus /_error/{code}.
    public function afficher(\Throwable|FlattenException $exception): Response
    {
        $http = $exception instanceof HttpExceptionInterface || $exception instanceof FlattenException;
        $statut = $http ? $exception->getStatusCode() : Response::HTTP_INTERNAL_SERVER_ERROR;
        $entetes = $http ? $exception->getHeaders() : [];

        $page = match (true) {
            401 === $statut, 403 === $statut => 'erreur_403',
            503 === $statut => 'erreur_503',
            $statut >= 500 => 'erreur_500',
            default => 'erreur_404',
        };

        $incident = '';
        $api = str_starts_with((string) $this->requetes->getMainRequest()?->getPathInfo(), '/api/');
        if ('erreur_500' === $page) {
            $incident = sprintf('URA-%s-%s', date('ymd'), strtoupper(bin2hex(random_bytes(3))));
            $this->logger->error('Incident {incident} : {message}', ['incident' => $incident, 'message' => $exception->getMessage(), 'exception' => $exception instanceof \Throwable ? $exception : null]);
            $entetes['X-Incident'] = $incident;
        }

        // L'API répond en JSON, avec un message lisible (jamais le détail d'une erreur interne)
        if ($api) {
            $message = $statut < 500 ? $exception->getMessage() : 'Le service est momentanément indisponible. Réessayez dans un instant.';
            return new JsonResponse(['erreur' => $message, 'incident' => $incident ?: null], $statut, $entetes);
        }

        $retour = 'erreur_503' === $page ? $this->retourPrevu() : '';

        return $this->repondre($page, $statut, $entetes, $incident, $retour);
    }

    // Page mise en cache par le service worker (public/sw.js) et affichée quand le réseau est coupé.
    #[Route('/hors-connexion', name: 'hors_connexion')]
    public function horsConnexion(): Response
    {
        return $this->repondre('erreur_hors_connexion', Response::HTTP_OK, [], '', '');
    }

    /** @param array<string, string> $entetes */
    private function repondre(string $page, int $statut, array $entetes, string $incident, string $retour): Response
    {
        try {
            $html = $this->lirePagePrerendue($page);
        } catch (\RuntimeException) {
            return new Response('Une erreur est survenue. Merci de réessayer dans quelques instants.', $statut, ['Content-Type' => 'text/plain; charset=UTF-8'] + $entetes);
        }

        $json = static fn (string $valeur): string => json_encode($valeur, \JSON_UNESCAPED_UNICODE | \JSON_HEX_TAG | \JSON_HEX_AMP | \JSON_HEX_APOS | \JSON_HEX_QUOT | \JSON_THROW_ON_ERROR);
        $html = strtr($html, [
            '%INCIDENT_JSON%' => $json($incident),
            '%RETOUR_JSON%' => $json($retour),
            '%INCIDENT%' => htmlspecialchars($incident, \ENT_QUOTES, 'UTF-8'),
            '%RETOUR%' => htmlspecialchars($retour, \ENT_QUOTES, 'UTF-8'),
        ]);

        $entetes['Content-Type'] = 'text/html; charset=UTF-8';
        $entetes['Cache-Control'] = 'no-store';

        return new Response($html, $statut, $entetes);
    }

    // Date de retour écrite dans var/maintenance (une ligne, ex. « Mardi 15 décembre · 18 h 00 »).
    private function retourPrevu(): string
    {
        $fichier = MaintenanceListener::fichier((string) $this->getParameter('kernel.project_dir'));
        $texte = is_file($fichier) ? trim((string) file_get_contents($fichier)) : '';

        return '' !== $texte ? mb_substr(strtok($texte, "\n") ?: $texte, 0, 80) : 'Dans quelques instants';
    }
}
