<?php

namespace App\EventListener;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Mode maintenance : tant que le fichier var/maintenance existe, toutes les pages
 * répondent 503 (page « Nous réglons le télescope »). Sa première ligne donne le retour prévu.
 *   activer :    echo "Mardi 15 décembre · 18 h 00" > var/maintenance
 *   désactiver : rm var/maintenance
 */
#[AsEventListener(event: KernelEvents::REQUEST, priority: 512)]
final class MaintenanceListener
{
    public function __construct(#[Autowire('%kernel.project_dir%')] private readonly string $projectDir)
    {
    }

    public static function fichier(string $projectDir): string
    {
        return $projectDir.'/var/maintenance';
    }

    public function __invoke(RequestEvent $event): void
    {
        if (!$event->isMainRequest() || !is_file(self::fichier($this->projectDir))) {
            return;
        }

        $chemin = $event->getRequest()->getPathInfo();
        if ('/hors-connexion' === $chemin || str_starts_with($chemin, '/_')) {
            return;
        }

        throw new ServiceUnavailableHttpException(600, 'Maintenance en cours.');
    }
}
