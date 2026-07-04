-- ============================================================
-- AgriMind Smart Agriculture System - Database Schema
-- MySQL 8.0
-- ============================================================

CREATE DATABASE IF NOT EXISTS agri_system
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE agri_system;

-- ============================================================
-- Table: farm_data
-- Stores sensor readings and AI recommendations per session
-- ============================================================
CREATE TABLE IF NOT EXISTS farm_data (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    soil_type      VARCHAR(50)  NOT NULL,
    moisture       DOUBLE       NOT NULL COMMENT 'Soil moisture percentage (0-100)',
    temperature    DOUBLE       NOT NULL COMMENT 'Ambient temperature in Celsius (-10 to 50)',
    humidity       DOUBLE       NOT NULL COMMENT 'Relative humidity percentage (0-100)',
    irrigation_rec VARCHAR(300)          COMMENT 'AI-generated irrigation recommendation',
    crop_rec       VARCHAR(300)          COMMENT 'AI-generated crop recommendation',
    fertilizer_rec VARCHAR(500)          COMMENT 'AI-generated fertilizer recommendation',
    session_id     VARCHAR(100)          COMMENT 'Frontend session identifier',
    created_at     DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: sensor_history
-- Time-series sensor readings for chart visualization
-- ============================================================
CREATE TABLE IF NOT EXISTS sensor_history (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    moisture     DOUBLE      NOT NULL,
    temperature  DOUBLE      NOT NULL,
    humidity     DOUBLE      NOT NULL,
    session_id   VARCHAR(100),
    recorded_at  DATETIME    DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sensor_session (session_id),
    INDEX idx_recorded_at (recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sample Data: farm_data
-- ============================================================
INSERT INTO farm_data (soil_type, moisture, temperature, humidity, irrigation_rec, crop_rec, fertilizer_rec, session_id, created_at) VALUES
(
    'Loamy',
    45.5,
    26.0,
    65.0,
    'IRRIGATION RECOMMENDED — Moisture below optimal. Schedule irrigation of 20-30mm within 24 hours.',
    'Maize, Soybean, Tomato, Potato — Loamy soil is the most versatile for a wide range of crops.',
    'NPK 14-14-14 (Balanced blend). Apply 100 kg/ha. Supplement with micronutrients (Zinc, Boron) for optimal yield.',
    'DEMO_SESSION_001',
    NOW() - INTERVAL 5 DAY
),
(
    'Clay',
    68.0,
    31.5,
    72.0,
    'NO IRRIGATION NEEDED — Soil moisture is at optimal level. Monitor daily.',
    'Rice, Wheat, Sugarcane — Clay soil retains moisture well, suitable for water-intensive crops.',
    'NPK 10-26-26 (Phosphorus-rich for clay). Apply 120 kg/ha. Clay soils need phosphorus to prevent nutrient lockup.',
    'DEMO_SESSION_001',
    NOW() - INTERVAL 4 DAY
),
(
    'Sandy',
    22.0,
    38.0,
    40.0,
    'IMMEDIATE IRRIGATION REQUIRED — Soil moisture critically low. Irrigate with 40-50mm water immediately.',
    'Millets, Sorghum — Drought-tolerant crops best for hot, sandy conditions.',
    'NPK 20-20-20 (Balanced) + Organic compost 5 tons/ha. Sandy soils lose nutrients fast — split application recommended. WARNING: Apply fertilizer only after irrigation — dry soil reduces nutrient absorption.',
    'DEMO_SESSION_002',
    NOW() - INTERVAL 3 DAY
),
(
    'Black',
    55.0,
    28.5,
    58.0,
    'NO IRRIGATION NEEDED — Soil moisture is at optimal level. Monitor daily.',
    'Cotton, Soybean, Sunflower, Jowar — Black cotton soils are mineral-rich, ideal for these crops.',
    'NPK 12-32-16 (Potassium-rich). Apply 80 kg/ha. Black soils retain potassium poorly during heavy rains.',
    'DEMO_SESSION_002',
    NOW() - INTERVAL 2 DAY
),
(
    'Red Laterite',
    35.0,
    33.0,
    55.0,
    'IRRIGATION RECOMMENDED — Moisture below optimal. Schedule irrigation of 20-30mm within 24 hours.',
    'Coffee, Tea, Groundnut, Millet — Red soils suit tropical crops with adequate fertilization.',
    'NPK 17-17-17 + Lime application to correct acidity. Red soils are iron-rich but often acidic; liming essential.',
    'DEMO_SESSION_003',
    NOW() - INTERVAL 1 DAY
);

-- ============================================================
-- Sample Data: sensor_history
-- ============================================================
INSERT INTO sensor_history (moisture, temperature, humidity, session_id, recorded_at) VALUES
(45.5, 26.0, 65.0, 'DEMO_SESSION_001', NOW() - INTERVAL 5 DAY),
(48.2, 27.5, 63.0, 'DEMO_SESSION_001', NOW() - INTERVAL 4 DAY),
(22.0, 38.0, 40.0, 'DEMO_SESSION_002', NOW() - INTERVAL 3 DAY),
(55.0, 28.5, 58.0, 'DEMO_SESSION_002', NOW() - INTERVAL 2 DAY),
(35.0, 33.0, 55.0, 'DEMO_SESSION_003', NOW() - INTERVAL 1 DAY);

-- ============================================================
-- Verification Queries
-- ============================================================
SELECT 'Database setup complete!' AS status;
SELECT COUNT(*) AS farm_data_records FROM farm_data;
SELECT COUNT(*) AS sensor_history_records FROM sensor_history;
