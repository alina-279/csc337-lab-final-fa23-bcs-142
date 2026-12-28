-- CUI Campus Resource Booking Service — Variant 0
-- Lab equipment catalogue + Loan bookings

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Roles
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('student', 'staff', 'admin');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE loan_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- =====================================================
-- users
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  email           citext      UNIQUE NOT NULL,
  password_hash   text        NOT NULL,
  full_name       text        NOT NULL,
  role            user_role   NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- =====================================================
-- lab_equipment (catalogue resource A)
-- =====================================================
CREATE TABLE IF NOT EXISTS lab_equipment (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text        NOT NULL,
  category        text        NOT NULL,
  description     text,
  total_quantity  integer     NOT NULL CHECK (total_quantity > 0),
  location        text,
  image_url       text,
  created_by      uuid        NOT NULL REFERENCES users(id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lab_equipment_category_idx ON lab_equipment (category);

-- =====================================================
-- loans (booking resource B)
-- =====================================================
CREATE TABLE IF NOT EXISTS loans (
  id                uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id      uuid         NOT NULL REFERENCES lab_equipment(id) ON DELETE RESTRICT,
  student_id        uuid         NOT NULL REFERENCES users(id),
  quantity          integer      NOT NULL CHECK (quantity > 0),
  start_time        timestamptz  NOT NULL,
  end_time          timestamptz  NOT NULL,
  status            loan_status  NOT NULL DEFAULT 'pending',
  requested_at      timestamptz  NOT NULL DEFAULT now(),
  confirmed_at      timestamptz,
  confirmed_by      uuid         REFERENCES users(id),
  completed_at      timestamptz,
  actual_return_at  timestamptz,
  cancelled_at      timestamptz,
  cancelled_by      uuid         REFERENCES users(id),
  notes             text,
  CHECK (end_time > start_time)
);

-- Student's loan lookup
CREATE INDEX IF NOT EXISTS loans_student_id_idx ON loans (student_id);

-- Nested /api/equipment/:id/loans
CREATE INDEX IF NOT EXISTS loans_equipment_id_idx ON loans (equipment_id);

-- Powers the capacity / overlap check
CREATE INDEX IF NOT EXISTS loans_active_window_idx
  ON loans USING gist (equipment_id, tstzrange(start_time, end_time, '[)'))
  WHERE status IN ('pending', 'confirmed');

-- =====================================================
-- View: live availability
-- =====================================================
CREATE OR REPLACE VIEW v_equipment_availability AS
SELECT
  e.id                                    AS equipment_id,
  e.total_quantity                        AS total,
  e.total_quantity
    - COALESCE((
        SELECT SUM(l.quantity)
          FROM loans l
         WHERE l.equipment_id = e.id
           AND l.status IN ('pending','confirmed')
           AND tstzrange(l.start_time, l.end_time, '[)')
            && tstzrange(now(), now() + interval '1 second', '[)')
      ), 0)                               AS available_now
FROM lab_equipment e;
