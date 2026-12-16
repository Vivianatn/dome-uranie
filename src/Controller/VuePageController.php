<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;

abstract class VuePageController extends AbstractController
{
    protected function renderVuePage(string $page): Response
    {
        return new Response($this->lirePagePrerendue($page), Response::HTTP_OK, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    protected function lirePagePrerendue(string $page): string
    {
        $projectDir = $this->getParameter('kernel.project_dir');
        if (!is_string($projectDir)) {
            throw new \LogicException('The Symfony project directory is not configured.');
        }

        $file = $projectDir.'/public/prerender/'.$page.'.html';
        if (!is_file($file)) {
            throw new \RuntimeException(sprintf('The pre-rendered Vue page "%s" is missing. Run npm run build.', $page));
        }

        $content = file_get_contents($file);
        if (false === $content) {
            throw new \RuntimeException(sprintf('Unable to read the pre-rendered Vue page "%s".', $page));
        }

        return $content;
    }
}
