-- AirAware AI PostgreSQL & Supabase Schema
-- Covers all 13 core tables with foreign keys, indexes, timestamps, and Row Level Security.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. users (mirrors auth.users for application metadata)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_profiles (11 lifestyle personalization attributes)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  age_group TEXT NOT NULL,
  occupation TEXT NOT NULL,
  commute_method TEXT NOT NULL,
  outdoor_duration_minutes INTEGER NOT NULL DEFAULT 45,
  household_size INTEGER NOT NULL DEFAULT 1,
  has_children_or_elderly BOOLEAN NOT NULL DEFAULT FALSE,
  work_preference TEXT NOT NULL DEFAULT 'Indoor',
  has_air_purifier BOOLEAN NOT NULL DEFAULT FALSE,
  cooking_fuel_and_ventilation TEXT NOT NULL,
  sustainability_goal TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 3. saved_locations
CREATE TABLE IF NOT EXISTS public.saved_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  pin_code TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. air_quality_records
CREATE TABLE IF NOT EXISTS public.air_quality_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  aqi_standard TEXT NOT NULL DEFAULT 'India CPCB NAQI (0-500)',
  aqi INTEGER NOT NULL,
  category TEXT NOT NULL,
  prominent_pollutant TEXT NOT NULL,
  pm25 DOUBLE PRECISION NOT NULL,
  pm10 DOUBLE PRECISION NOT NULL,
  co DOUBLE PRECISION,
  no2 DOUBLE PRECISION,
  so2 DOUBLE PRECISION,
  o3 DOUBLE PRECISION,
  temperature_c DOUBLE PRECISION,
  humidity_pct DOUBLE PRECISION,
  wind_speed_kmh DOUBLE PRECISION,
  wind_direction_deg DOUBLE PRECISION,
  data_source TEXT NOT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. daily_recommendations
CREATE TABLE IF NOT EXISTS public.daily_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  aqi_value INTEGER NOT NULL,
  aqi_status TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  payload JSONB NOT NULL,
  engine TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. daily_routines
CREATE TABLE IF NOT EXISTS public.daily_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  routine_date DATE NOT NULL DEFAULT CURRENT_DATE,
  location_name TEXT NOT NULL,
  activities JSONB NOT NULL,
  engine TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. completed_actions
CREATE TABLE IF NOT EXISTS public.completed_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  routine_id UUID REFERENCES public.daily_routines(id) ON DELETE SET NULL,
  action_title TEXT NOT NULL,
  category TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. impact_records
CREATE TABLE IF NOT EXISTS public.impact_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT NOT NULL,
  distance_km DOUBLE PRECISION NOT NULL DEFAULT 0,
  passengers INTEGER NOT NULL DEFAULT 1,
  energy_kwh_saved DOUBLE PRECISION NOT NULL DEFAULT 0,
  co2_avoided_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
  vehicle_km_avoided DOUBLE PRECISION NOT NULL DEFAULT 0,
  recorded_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. community_groups (public aggregate info only - no private household health data)
CREATE TABLE IF NOT EXISTS public.community_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  pin_code TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. community_members
CREATE TABLE IF NOT EXISTS public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.community_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  public_alias TEXT NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- 11. community_challenges
CREATE TABLE IF NOT EXISTS public.community_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.community_groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  target_count INTEGER NOT NULL DEFAULT 3,
  unit TEXT NOT NULL DEFAULT 'days',
  badge_name TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ
);

-- 12. challenge_participation
CREATE TABLE IF NOT EXISTS public.challenge_participation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES public.community_challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(challenge_id, user_id)
);

-- 13. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_saved_locations_user ON public.saved_locations(user_id);
CREATE INDEX IF NOT EXISTS idx_aq_records_location_time ON public.air_quality_records(location_name, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_recs_user_time ON public.daily_recommendations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_routines_user_date ON public.daily_routines(user_id, routine_date DESC);
CREATE INDEX IF NOT EXISTS idx_completed_actions_user ON public.completed_actions(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_impact_records_user_date ON public.impact_records(user_id, recorded_date DESC);
CREATE INDEX IF NOT EXISTS idx_community_members_group ON public.community_members(group_id);
CREATE INDEX IF NOT EXISTS idx_challenge_part_user ON public.challenge_participation(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.air_quality_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completed_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policies (Owner-only for private tables, authenticated read for public community & AQI logs)
CREATE POLICY "Users manage own user record" ON public.users FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users manage own profile" ON public.user_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own locations" ON public.saved_locations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anyone can read AQI snapshots" ON public.air_quality_records FOR SELECT USING (TRUE);
CREATE POLICY "Users manage own recommendations" ON public.daily_recommendations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own routines" ON public.daily_routines FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own completed actions" ON public.completed_actions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own impact records" ON public.impact_records FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anyone can read community groups" ON public.community_groups FOR SELECT USING (TRUE);
CREATE POLICY "Authenticated users can create community groups" ON public.community_groups FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users manage own community membership" ON public.community_members FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anyone can read challenges" ON public.community_challenges FOR SELECT USING (TRUE);
CREATE POLICY "Users manage own challenge participation" ON public.challenge_participation FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
