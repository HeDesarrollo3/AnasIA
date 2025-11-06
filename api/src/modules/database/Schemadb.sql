-- ============================================
-- SCHEMA: Sistema de Gestión de Resultados Médicos
-- ============================================

CREATE TABLE Users (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    position VARCHAR(100),
    professionalCard VARCHAR(50),
    role ENUM('ADMIN', 'DOCTOR', 'USER') NOT NULL DEFAULT 'USER',
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    dateJoined TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lastLogin TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE BlacklistedTokens (
    tokenId INT AUTO_INCREMENT PRIMARY KEY,
    tokenType ENUM('ACCESS', 'REFRESH') NOT NULL,
    expiresAt TIMESTAMP NOT NULL,
    blacklistedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    userId INT NOT NULL,
    FOREIGN KEY (userId) REFERENCES Users(userId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Patients (
    patientId INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(100) NOT NULL,
    documentType ENUM('CC', 'TI', 'CE', 'PA', 'RC') NOT NULL,
    documentNumber VARCHAR(20) NOT NULL,
    gender ENUM('M', 'F', 'OTHER') NOT NULL,
    birthDate DATE NOT NULL,
    phonePrefix VARCHAR(5) NOT NULL DEFAULT '+57',
    phoneNumber VARCHAR(15) NOT NULL,
    email VARCHAR(100),
    UNIQUE KEY unique_document (documentType, documentNumber)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Results (
    resultId INT AUTO_INCREMENT PRIMARY KEY,
    dateAndHour TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    prediction VARCHAR(100) NOT NULL,
    confidencePercentage DECIMAL(5,2) NOT NULL CHECK (confidencePercentage >= 0 AND confidencePercentage <= 100),
    observations TEXT,
    status ENUM('PENDING', 'CORRECTED', 'VERIFIED') NOT NULL DEFAULT 'PENDING',
    patientId INT NOT NULL,
    userId INT NOT NULL,
    FOREIGN KEY (patientId) REFERENCES Patients(patientId) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES Users(userId) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Images (
    imageId INT AUTO_INCREMENT PRIMARY KEY,
    filePath VARCHAR(500) NOT NULL,
    uploadedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resultId INT NOT NULL,
    FOREIGN KEY (resultId) REFERENCES Results(resultId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE CorrectedResults (
    correctedResultId INT AUTO_INCREMENT PRIMARY KEY,
    correctedPrediction VARCHAR(100) NOT NULL,
    observations TEXT,
    correctedDate TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resultId INT NOT NULL,
    correctedBy INT NOT NULL,
    FOREIGN KEY (resultId) REFERENCES Results(resultId) ON DELETE CASCADE,
    FOREIGN KEY (correctedBy) REFERENCES Users(userId) ON DELETE RESTRICT,
    INDEX idx_result_date (resultId, correctedDate DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Traceabilities (
    traceabilityId INT AUTO_INCREMENT PRIMARY KEY,
    dateAndHour TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activityType VARCHAR(50) NOT NULL,
    entityType ENUM('USER', 'PATIENT', 'RESULT', 'CORRECTION') NOT NULL,
    entityId INT NOT NULL,
    userId INT NOT NULL,
    fieldChanged VARCHAR(50),
    previousValue TEXT,
    newValue TEXT,
    FOREIGN KEY (userId) REFERENCES Users(userId) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;