-- ═══════════════════════════════════════════════════════════════════════
-- Grace Salon — Migration: Add variants column + seed real services
-- Run this in: Supabase Dashboard → SQL Editor
-- STEP 1: Add variants column
-- STEP 2: Delete old sample data
-- STEP 3: Insert real services
-- ═══════════════════════════════════════════════════════════════════════

-- STEP 1: Add variants column (JSONB) to services table
ALTER TABLE services ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT NULL;

-- STEP 2: Remove all old sample/placeholder services
DELETE FROM services;

-- STEP 3: Insert real services

-- ── Facials & Clean Up ──────────────────────────────────────────────
INSERT INTO services (title, category, price, duration, variants) VALUES
('Green Tea',          'Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":700}]'),
('Shahnaz Gold',       'Facials & Clean Up', 500,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":500}]'),
('Shahnaz Diamond',    'Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1500},{"type":"Clean-Up","price":700}]'),
('Lotus',              'Facials & Clean Up', 800,  60, '[{"type":"Facial","price":1500},{"type":"Clean-Up","price":800}]'),
('Oxy',                'Facials & Clean Up', 500,  60, '[{"type":"Facial","price":1000},{"type":"Clean-Up","price":500}]'),
('Aroma Herbal Line',  'Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":700}]'),
('O2+',                'Facials & Clean Up', 800,  60, '[{"type":"Facial","price":1600},{"type":"Clean-Up","price":800}]'),
('Pearl',              'Facials & Clean Up', 600,  60, '[{"type":"Facial","price":1000},{"type":"Clean-Up","price":600}]'),
('Wine',               'Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":700}]'),
('Papaya',             'Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1000},{"type":"Clean-Up","price":700}]'),
('Charcole',           'Facials & Clean Up', 600,  60, '[{"type":"Facial","price":1000},{"type":"Clean-Up","price":600}]'),
('VLCC (Gold)',        'Facials & Clean Up', 600,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":600}]'),
('Bridal Glow (Aroma)','Facials & Clean Up', 700,  60, '[{"type":"Facial","price":1500},{"type":"Clean-Up","price":700}]'),
('Haldi Chandan',      'Facials & Clean Up', 500,  60, '[{"type":"Facial","price":1000},{"type":"Clean-Up","price":500}]'),
('VLCC Diamond',       'Facials & Clean Up', 600,  60, '[{"type":"Facial","price":1200},{"type":"Clean-Up","price":600}]');

-- ── Waxing ──────────────────────────────────────────────────────────
INSERT INTO services (title, category, price, duration, variants) VALUES
('Full Arms With Underarms', 'Waxing', 200, 30, '[{"type":"Normal Wax","price":200},{"type":"Chocolate Wax","price":220},{"type":"Rica Wax","price":500}]'),
('Half Arms',                'Waxing', 100, 20, '[{"type":"Normal Wax","price":100},{"type":"Chocolate Wax","price":120},{"type":"Rica Wax","price":200}]'),
('Full Legs',                'Waxing', 300, 40, '[{"type":"Normal Wax","price":300},{"type":"Chocolate Wax","price":320},{"type":"Rica Wax","price":600}]'),
('Half Legs',                'Waxing', 150, 20, '[{"type":"Normal Wax","price":150},{"type":"Chocolate Wax","price":220},{"type":"Rica Wax","price":300}]'),
('Stomach & Back',           'Waxing', 300, 30, '[{"type":"Normal Wax","price":300},{"type":"Chocolate Wax","price":400},{"type":"Rica Wax","price":700}]'),
('Face',                     'Waxing', 100, 15, '[{"type":"Normal Wax","price":100},{"type":"Chocolate Wax","price":200},{"type":"Rica Wax","price":300}]'),
('Underarms',                'Waxing',  50, 10, '[{"type":"Normal Wax","price":50},{"type":"Chocolate Wax","price":70},{"type":"Rica Wax","price":100}]'),
('Side Locks',               'Waxing',  50, 10, '[{"type":"Normal Wax","price":50},{"type":"Chocolate Wax","price":70},{"type":"Rica Wax","price":100}]'),
('Chin',                     'Waxing',  50, 10, '[{"type":"Normal Wax","price":50},{"type":"Chocolate Wax","price":70},{"type":"Rica Wax","price":100}]'),
('Upper Lips',               'Waxing',  40, 10, '[{"type":"Normal Wax","price":40},{"type":"Chocolate Wax","price":60},{"type":"Rica Wax","price":80}]'),
('Bikni Wax',                'Waxing', 700, 30, '[{"type":"Normal Wax","price":700},{"type":"Chocolate Wax","price":800},{"type":"Rica Wax","price":1000}]');

-- ── Bleach ──────────────────────────────────────────────────────────
INSERT INTO services (title, category, price, duration, variants) VALUES
('Face Bleach',      'Bleach', 120, 20, '[{"type":"Nor.","price":120},{"type":"Oxy.","price":150},{"type":"Olivia","price":150},{"type":"Mango","price":180},{"type":"O3","price":220},{"type":"Wella","price":250}]'),
('Neck Bleach',      'Bleach', 120, 20, '[{"type":"Nor.","price":120},{"type":"Oxy.","price":150},{"type":"Olivia","price":150},{"type":"Mango","price":150},{"type":"O3","price":200},{"type":"Wella","price":250}]'),
('Arms Bleach',      'Bleach', 250, 25, '[{"type":"Nor.","price":250},{"type":"Oxy.","price":300},{"type":"Olivia","price":300},{"type":"Mango","price":300},{"type":"O3","price":350},{"type":"Wella","price":350}]'),
('Legs Bleach',      'Bleach', 300, 30, '[{"type":"Nor.","price":300},{"type":"Oxy.","price":350},{"type":"Olivia","price":350},{"type":"Mango","price":350},{"type":"O3","price":400},{"type":"Wella","price":400}]'),
('Back Bleach',      'Bleach', 300, 25, '[{"type":"Nor.","price":300},{"type":"Oxy.","price":350},{"type":"Olivia","price":350},{"type":"Mango","price":250},{"type":"O3","price":350},{"type":"Wella","price":350}]'),
('Full Body Bleach', 'Bleach', 1000, 60, '[{"type":"Nor.","price":1000},{"type":"Oxy.","price":1200},{"type":"Olivia","price":1200},{"type":"Mango","price":1500},{"type":"O3","price":1800},{"type":"Wella","price":1800}]');

-- ── Body Care ───────────────────────────────────────────────────────
INSERT INTO services (title, category, price, duration, variants) VALUES
('Normal Manicure',      'Body Care', 250,  30, NULL),
('Full Pack Manicure',   'Body Care', 400,  45, NULL),
('Normal Pedicure',      'Body Care', 300,  35, NULL),
('Full Pack Pedicure',   'Body Care', 450,  50, NULL),
('Full Arms Massage',    'Body Care', 200,  20, NULL),
('Half Legs Massage',    'Body Care', 250,  25, NULL),
('Full Body Massage',    'Body Care', 1200, 60, NULL),
('Full Body Polishing',  'Body Care', 2500, 90, NULL),
('Body Scrub With Pack', 'Body Care', 2000, 75, NULL),
('Full Legs Massage',    'Body Care', 500,  40, NULL);
