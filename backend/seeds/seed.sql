-- Seed users: all passwords are bcrypt hash of "password"
-- Hash below generated with bcrypt, 10 rounds: $2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa
INSERT INTO users (id, email, password_hash, full_name, role) VALUES
  ('11111111-1111-1111-1111-111111111111', 'admin@cui.edu.pk', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa', 'Admin User',  'admin'),
  ('22222222-2222-2222-2222-222222222222', 'staff@cui.edu.pk', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa', 'Staff User',  'staff'),
  ('33333333-3333-3333-3333-333333333333', 'alice@cui.edu.pk', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa', 'Alice Khan',  'student'),
  ('44444444-4444-4444-4444-444444444444', 'bob@cui.edu.pk',   '$2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa', 'Bob Ahmed',   'student'),
  ('55555555-5555-5555-5555-555555555555', 'carol@cui.edu.pk', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8e0KZx3mZLXkY0u5Aebq4QwJ5mLRRa', 'Carol Riaz',  'student')
ON CONFLICT (email) DO NOTHING;

-- Seed lab equipment
INSERT INTO lab_equipment (id, name, category, description, total_quantity, location, created_by) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Fluke 115 Multimeter',       'instrument', 'Digital multimeter with True-RMS',          6, 'Lab 3, Shelf B', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'Rigol DS1054Z Oscilloscope', 'instrument', '4-channel, 50 MHz oscilloscope',             2, 'Lab 3, Bench 1', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'Arduino Uno Kit',            'kit',        'Uno R3 + sensors starter kit',              10, 'Lab 2, Cabinet A','22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000004', 'Soldering Station',          'kit',        'Hakko FX-888D temperature-controlled',       3, 'Lab 2, Bench 2', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000005', 'Safety Goggles',             'safety',     'ANSI Z87.1 rated',                          20, 'Lab 1, Cabinet', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (id) DO NOTHING;

-- Lab final test users (password "pass1234", hashed by scripts/seed.js)
INSERT INTO users (id, email, username, password_hash, full_name, role) VALUES
  ('66666666-6666-4666-8666-666666666666', 'student1@cui.edu.pk', 'student1', 'set-by-seed-script', 'Student One', 'student'),
  ('77777777-7777-4777-8777-777777777777', 'staff1@cui.edu.pk',   'staff1',   'set-by-seed-script', 'Staff One',   'staff')
ON CONFLICT (email) DO NOTHING;

-- More equipment, so the catalogue has several pages
INSERT INTO lab_equipment (id, name, category, description, total_quantity, location, created_by) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000006', 'Raspberry Pi 4 Kit', 'kit', '4 GB board with power supply, case and 32 GB card', 8, 'Lab 2, Cabinet A', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000007', 'ESP32 Dev Board', 'kit', 'Wi-Fi and Bluetooth microcontroller board', 15, 'Lab 2, Cabinet B', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000008', 'Bench Power Supply', 'instrument', 'Dual output, 0 to 30 V, 5 A', 4, 'Lab 3, Bench 2', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000009', 'Function Generator', 'instrument', '25 MHz, two channels, sine, square and ramp', 3, 'Lab 3, Bench 3', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000010', 'Logic Analyzer', 'instrument', '8 channels at 24 MHz, USB', 5, 'Lab 3, Shelf A', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000011', 'LCR Meter', 'instrument', 'Measures inductance, capacitance and resistance', 2, 'Lab 3, Shelf B', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000012', 'Breadboard and Jumper Set', 'kit', '830-point breadboard with 65 jumper wires', 25, 'Lab 2, Cabinet C', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000013', 'FPGA Trainer Board', 'kit', 'Artix-7 board with switches, LEDs and VGA output', 6, 'Lab 4, Cabinet A', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000014', 'Network Cable Tester', 'tool', 'Tests RJ45 and RJ11 cables for wiring faults', 4, 'Lab 5, Shelf A', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000015', 'Crimping Tool', 'tool', 'RJ45 crimper with a wire stripper', 7, 'Lab 5, Shelf A', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000016', 'Thermal Camera', 'instrument', 'Handheld infrared camera, 160 x 120 pixels', 1, 'Lab 3, Locked cabinet', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000017', 'ESD Wrist Strap', 'safety', 'Grounding strap for handling circuit boards', 18, 'Lab 1, Cabinet', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000018', 'Digital Caliper', 'tool', '150 mm range, 0.01 mm resolution', 9, 'Lab 1, Drawer 2', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (id) DO NOTHING;
