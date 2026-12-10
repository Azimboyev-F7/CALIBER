-- Apply once in the Supabase SQL Editor. Safe to re-run.
-- Essay-writing videos: one row per video plus a PRIVATE storage bucket for the files.
-- Only the server (service role) reads or writes them: RLS is on and there are no policies.
BEGIN;
CREATE TABLE IF NOT EXISTS public.essay_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  storage_path text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Which tab on the Essays page the video belongs to (added after the first release).
ALTER TABLE public.essay_videos ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'start'
  CHECK (category IN ('start', 'tips', 'preview'));
ALTER TABLE public.essay_videos ENABLE ROW LEVEL SECURITY;

-- The per-file limit also depends on your plan (50 MB on Supabase Free).
INSERT INTO storage.buckets (id, name, public, allowed_mime_types)
VALUES ('essay-videos', 'essay-videos', false, ARRAY['video/mp4','video/webm','video/quicktime'])
ON CONFLICT (id) DO UPDATE SET public = false, allowed_mime_types = EXCLUDED.allowed_mime_types;
COMMIT;
