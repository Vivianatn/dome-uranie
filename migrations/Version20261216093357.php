<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261216093357 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE commande (id INT AUTO_INCREMENT NOT NULL, numero VARCHAR(20) NOT NULL, email VARCHAR(180) NOT NULL, lignes JSON NOT NULL, client JSON NOT NULL, totaux JSON NOT NULL, total INT NOT NULL, reception VARCHAR(20) DEFAULT NULL, code_retrait VARCHAR(20) DEFAULT NULL, moyen VARCHAR(20) NOT NULL, statut VARCHAR(20) NOT NULL, cree_le DATETIME NOT NULL, utilisateur_id INT DEFAULT NULL, UNIQUE INDEX UNIQ_6EEAA67DF55AE19E (numero), INDEX IDX_6EEAA67DAF820231 (cree_le), INDEX IDX_6EEAA67DFB88E14F (utilisateur_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE demande_devis (id INT AUTO_INCREMENT NOT NULL, numero VARCHAR(20) NOT NULL, email VARCHAR(180) NOT NULL, etablissement VARCHAR(160) NOT NULL, donnees JSON NOT NULL, total INT NOT NULL, cree_le DATETIME NOT NULL, UNIQUE INDEX UNIQ_7DF94602F55AE19E (numero), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE message (id INT AUTO_INCREMENT NOT NULL, type VARCHAR(30) NOT NULL, email VARCHAR(180) NOT NULL, donnees JSON NOT NULL, page VARCHAR(255) NOT NULL, cree_le DATETIME NOT NULL, INDEX IDX_B6BD307F8CDE5729AF820231 (type, cree_le), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE produit (id VARCHAR(60) NOT NULL, nom VARCHAR(120) NOT NULL, rayon VARCHAR(30) NOT NULL, prix INT NOT NULL, variantes JSON DEFAULT NULL, epuise TINYINT NOT NULL, hors_catalogue TINYINT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE seance (id VARCHAR(60) NOT NULL, titre VARCHAR(120) NOT NULL, tarifs JSON NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE utilisateur (id INT AUTO_INCREMENT NOT NULL, email VARCHAR(180) NOT NULL, mot_de_passe VARCHAR(255) NOT NULL, prenom VARCHAR(80) NOT NULL, nom VARCHAR(80) NOT NULL, telephone VARCHAR(30) NOT NULL, adresse VARCHAR(255) NOT NULL, role VARCHAR(20) NOT NULL, preferences JSON NOT NULL, enfants JSON NOT NULL, cree_le DATETIME NOT NULL, UNIQUE INDEX UNIQ_1D1C63B3E7927C74 (email), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67DFB88E14F FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id) ON DELETE SET NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67DFB88E14F');
        $this->addSql('DROP TABLE commande');
        $this->addSql('DROP TABLE demande_devis');
        $this->addSql('DROP TABLE message');
        $this->addSql('DROP TABLE produit');
        $this->addSql('DROP TABLE seance');
        $this->addSql('DROP TABLE utilisateur');
    }
}
