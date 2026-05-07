CREATE DATABASE IF NOT EXISTS universite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE universite;

CREATE TABLE etudiants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) UNIQUE NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    date_naissance DATE NOT NULL,
    adresse TEXT,
    ville VARCHAR(100),
    filiere VARCHAR(50) NOT NULL,
    niveau VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    verification_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    verified_by VARCHAR(100),
    verification_date DATE,
    rejection_reason TEXT,
    date_inscription DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    type_document ENUM('bac', 'cv', 'cn') NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
    taille BIGINT NOT NULL,
    type_mime VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES etudiants(id) ON DELETE CASCADE
);

CREATE TABLE administrateurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('super_admin', 'admin') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO administrateurs (username, password, nom, prenom, email, role) 
VALUES ('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'System', 'admin@universite.edu', 'super_admin');

INSERT INTO etudiants (student_id, nom, prenom, email, telephone, date_naissance, adresse, ville, filiere, niveau, password, verification_status, verified_by, verification_date, date_inscription) VALUES

CREATE INDEX idx_etudiants_email ON etudiants(email);
CREATE INDEX idx_etudiants_filiere ON etudiants(filiere);
CREATE INDEX idx_etudiants_niveau ON etudiants(niveau);
CREATE INDEX idx_etudiants_status ON etudiants(verification_status);
CREATE INDEX idx_etudiants_ville ON etudiants(ville);
CREATE INDEX idx_etudiants_nom_prenom ON etudiants(nom, prenom);

CREATE VIEW vue_statistiques AS
SELECT 
    COUNT(*) as total_etudiants,
    SUM(CASE WHEN verification_status = 'approved' THEN 1 ELSE 0 END) as approuves,
    SUM(CASE WHEN verification_status = 'pending' THEN 1 ELSE 0 END) as en_attente,
    SUM(CASE WHEN verification_status = 'rejected' THEN 1 ELSE 0 END) as rejetes,
    filiere,
    niveau,
    ville
FROM etudiants
GROUP BY filiere, niveau, ville;