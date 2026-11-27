-- ═══════════════════════════════════════════════════════════════════════════════
-- FEEL & HEAL YOGA — MEMBERSHIP, LOCATIONS & BATCH DEMAND INTELLIGENCE SCHEMA
-- Run this in Supabase SQL Editor to support the updated memberships & AI batch planning
-- ═══════════════════════════════════════════════════════════════════════════════

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. LOCATIONS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS locations (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  short_name  text NOT NULL,
  area        text NOT NULL,
  address     text NOT NULL,
  type        text NOT NULL CHECK (type IN ('offline', 'online')),
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'upcoming')),
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

INSERT INTO locations (id, name, short_name, area, address, type, status) VALUES
  ('adhiraj_garden', 'Club House, Adhiraj Garden', 'Adhiraj Garden Studio', 'Sector 5, Kharghar', 'Club House, Adhiraj Garden, Sector 5, Kharghar, Navi Mumbai – 410210', 'offline', 'active'),
  ('matchpoint_kharghar', 'Matchpoint, Sector 5, Kharghar, Navi Mumbai', 'Matchpoint Studio', 'Sector 5, Kharghar', 'Matchpoint, Sector 5, Kharghar, Navi Mumbai', 'offline', 'active'),
  ('online_studio', 'Feel & Heal Online Studio', 'Online Live Studio', 'Virtual', 'Live interactive classes on Zoom / Google Meet', 'online', 'active')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  status = EXCLUDED.status;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. MEMBERSHIP PLANS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS membership_plans (
  id                  text PRIMARY KEY,
  name                text NOT NULL,
  program_id          text NOT NULL,
  program_name        text NOT NULL,
  mode                text NOT NULL CHECK (mode IN ('offline', 'online')),
  frequency           text NOT NULL CHECK (frequency IN ('5_days', '3_days')),
  frequency_label     text NOT NULL,
  days                text NOT NULL,
  monthly_price       numeric(10,2) NOT NULL,
  quarterly_price     numeric(10,2) NOT NULL,
  quarterly_savings   numeric(10,2) NOT NULL,
  drop_in_price       numeric(10,2) NOT NULL,
  is_popular          boolean DEFAULT false,
  features            text[] DEFAULT '{}',
  notes               text,
  is_active           boolean DEFAULT true,
  created_at          timestamptz DEFAULT now()
);

INSERT INTO membership_plans (id, name, program_id, program_name, mode, frequency, frequency_label, days, monthly_price, quarterly_price, quarterly_savings, drop_in_price, is_popular, features, notes) VALUES
  ('offline_general_5d', 'General Yoga & Fitness – 5 Days/Week', 'general_yoga', 'General Yoga & Fitness', 'offline', '5_days', '5 Days / Week (Mon – Fri)', 'Monday to Friday', 1999, 5499, 498, 199, true, ARRAY['Hatha & Vinyasa yoga sessions', 'Pranayama & breathwork', 'Strength, stamina & flexibility', 'Small intimate batches', 'Guided relaxation'], null),
  ('offline_general_3d', 'General Yoga & Fitness – 3 Days/Week', 'general_yoga', 'General Yoga & Fitness', 'offline', '3_days', '3 Days / Week (Mon, Wed, Fri)', 'Monday, Wednesday, Friday', 1499, 4299, 198, 199, false, ARRAY['3 days per week schedule (MWF)', 'Active at Matchpoint Kharghar', 'Ideal balance for professionals', 'Cardio endurance & stress release'], 'Exclusively for General Yoga & Fitness. Not offered under Weight Loss.'),
  ('offline_weightloss_5d', 'Weight Loss & Fitness Program', 'weight_loss', 'Weight Loss & Fitness Program', 'offline', '5_days', '5 Days / Week (Intensive)', 'Monday to Friday', 2499, 6499, 998, 199, true, ARRAY['Structured yoga sessions', 'Functional bodyweight workouts', 'Personalised diet chart', 'Diet and nutrition guidance', 'Weekly weight tracking', 'Progress monitoring', 'Personalised guidance and support'], '5 days intensive commitment required.'),
  ('online_general_5d', 'General Yoga & Fitness – 5 Days/Week (Online)', 'general_yoga', 'General Yoga & Fitness', 'online', '5_days', '5 Days / Week (Mon – Fri)', 'Monday to Friday', 1499, 3999, 498, 149, true, ARRAY['Live interactive video sessions', 'Real-time posture corrections', 'Pranayama & meditation', 'Join from home or travel'], null),
  ('online_weightloss_5d', 'Weight Loss & Fitness Program (Online)', 'weight_loss', 'Weight Loss & Fitness Program', 'online', '5_days', '5 Days / Week (Intensive)', 'Monday to Friday', 1999, 4999, 998, 149, false, ARRAY['Yoga and functional workouts', 'Personalised diet chart', 'Diet and nutrition guidance', 'Weekly weight tracking', 'Progress monitoring'], null)
ON CONFLICT (id) DO UPDATE SET
  monthly_price = EXCLUDED.monthly_price,
  quarterly_price = EXCLUDED.quarterly_price,
  quarterly_savings = EXCLUDED.quarterly_savings;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. MEMBERSHIP ENQUIRIES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS membership_enquiries (
  id                          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name                   text NOT NULL,
  phone                       text NOT NULL,
  email                       text,
  mode                        text NOT NULL CHECK (mode IN ('offline', 'online')),
  location_id                 text REFERENCES locations(id),
  location_name               text,
  program_id                  text NOT NULL,
  program_name                text NOT NULL,
  frequency                   text DEFAULT '5_days',
  duration                    text DEFAULT 'monthly',
  batch_id                    text,
  batch_name                  text,
  batch_timing                text,
  quoted_amount               numeric(10,2) NOT NULL,
  referral_code_or_name       text,
  referral_discount_eligible  boolean DEFAULT false,
  referral_discount_amount    numeric(10,2) DEFAULT 0,
  referral_verified           boolean DEFAULT false,
  notes                       text,
  source                      text DEFAULT 'website',
  status                      text NOT NULL DEFAULT 'new_enquiry' CHECK (
    status IN ('new_enquiry', 'contacted', 'interested', 'waitlisted', 'batch_proposed', 'batch_confirmed', 'membership_converted', 'closed')
  ),
  is_duplicate                boolean DEFAULT false,
  created_at                  timestamptz DEFAULT now(),
  updated_at                  timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_membership_enquiries_phone ON membership_enquiries(phone);
CREATE INDEX IF NOT EXISTS idx_membership_enquiries_status ON membership_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_membership_enquiries_created ON membership_enquiries(created_at DESC);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. PREFERRED BATCH REQUESTS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS preferred_batch_requests (
  id                          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name                   text NOT NULL,
  phone                       text NOT NULL,
  email                       text,
  mode                        text NOT NULL CHECK (mode IN ('offline', 'online')),
  preferred_location          text NOT NULL,
  preferred_program           text NOT NULL,
  preferred_days              text[] NOT NULL,
  preferred_start_time        text NOT NULL,
  alternative_time            text,
  preferred_frequency         text NOT NULL CHECK (preferred_frequency IN ('3_days', '5_days')),
  additional_requirements     text,
  consent_updates             boolean NOT NULL DEFAULT true,
  status                      text NOT NULL DEFAULT 'pending_review' CHECK (
    status IN ('pending_review', 'contacted', 'interested', 'waitlisted', 'batch_proposed', 'batch_confirmed', 'membership_converted', 'closed')
  ),
  is_duplicate                boolean DEFAULT false,
  created_at                  timestamptz DEFAULT now(),
  updated_at                  timestamptz DEFAULT now(),
  CONSTRAINT check_3day_not_weightloss CHECK (
    NOT (preferred_program ILIKE '%weight loss%' AND preferred_frequency = '3_days')
  )
);

CREATE INDEX IF NOT EXISTS idx_preferred_batch_phone ON preferred_batch_requests(phone);
CREATE INDEX IF NOT EXISTS idx_preferred_batch_status ON preferred_batch_requests(status);
CREATE INDEX IF NOT EXISTS idx_preferred_batch_location ON preferred_batch_requests(preferred_location);
CREATE INDEX IF NOT EXISTS idx_preferred_batch_program ON preferred_batch_requests(preferred_program);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. DEMAND THRESHOLDS CONFIG (FOR ADMIN)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS demand_threshold_settings (
  id                  text PRIMARY KEY DEFAULT 'global_config',
  low_threshold       int NOT NULL DEFAULT 4,
  growing_threshold   int NOT NULL DEFAULT 9,
  review_threshold    int NOT NULL DEFAULT 10,
  window_minutes      int NOT NULL DEFAULT 30,
  updated_by          uuid,
  updated_at          timestamptz DEFAULT now()
);

INSERT INTO demand_threshold_settings (id, low_threshold, growing_threshold, review_threshold, window_minutes)
VALUES ('global_config', 4, 9, 10, 30)
ON CONFLICT (id) DO NOTHING;
