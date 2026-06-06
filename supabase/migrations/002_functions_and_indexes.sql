-- ============================================================
-- ADDITIONAL SQL — run after the main schema
-- File: supabase/migrations/002_functions_and_indexes.sql
-- ============================================================

-- Function to increment upload count atomically
CREATE OR REPLACE FUNCTION increment_uploads_count(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.users
  SET uploads_count = uploads_count + 1,
      updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment searches count atomically  
CREATE OR REPLACE FUNCTION increment_searches_count(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.users
  SET searches_count = searches_count + 1,
      updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get top landmarks (for admin dashboard)
CREATE OR REPLACE FUNCTION get_top_landmarks(limit_n INTEGER DEFAULT 10)
RETURNS TABLE(landmark_name TEXT, detection_count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT lr.landmark_name, COUNT(*) as detection_count
  FROM public.landmark_results lr
  GROUP BY lr.landmark_name
  ORDER BY detection_count DESC
  LIMIT limit_n;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get analytics summary (admin only)
CREATE OR REPLACE FUNCTION get_analytics_summary(days_back INTEGER DEFAULT 30)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_users', (SELECT COUNT(*) FROM public.users),
    'total_uploads', (SELECT COUNT(*) FROM public.uploads),
    'total_detections', (SELECT COUNT(*) FROM public.landmark_results),
    'total_saves', (SELECT COUNT(*) FROM public.saved_locations),
    'recent_detections', (
      SELECT COUNT(*) FROM public.landmark_results
      WHERE created_at > NOW() - (days_back || ' days')::INTERVAL
    ),
    'recent_signups', (
      SELECT COUNT(*) FROM public.users
      WHERE created_at > NOW() - (days_back || ' days')::INTERVAL
    )
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Additional performance indexes
CREATE INDEX IF NOT EXISTS idx_landmark_results_country ON public.landmark_results(country);
CREATE INDEX IF NOT EXISTS idx_landmark_results_created_at ON public.landmark_results(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_locations_user_created ON public.saved_locations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploads_created_at ON public.uploads(created_at DESC);

-- Updated_at trigger for users table
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Allow admins to read all analytics
CREATE POLICY "Admins can read all analytics"
  ON public.analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND (raw_app_meta_data->>'role') = 'admin'
    )
  );

-- Grant admin to read all user data
CREATE POLICY "Admins can read all users"
  ON public.users FOR SELECT
  USING (
    id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND (raw_app_meta_data->>'role') = 'admin'
    )
  );
