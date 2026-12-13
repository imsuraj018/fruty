-- ============================================
-- CODESQUAD: AUTOMATIC SCORING SYSTEM
-- ============================================

-- 1. Create score ledger
CREATE TABLE IF NOT EXISTS public.score_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    submission_id UUID NOT NULL UNIQUE
        REFERENCES public.submissions(id) ON DELETE CASCADE,

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    awarded_points INTEGER NOT NULL CHECK (awarded_points > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_score_events_user
ON public.score_events(user_id);

CREATE INDEX IF NOT EXISTS idx_score_events_challenge
ON public.score_events(challenge_id);

CREATE INDEX IF NOT EXISTS idx_score_events_created
ON public.score_events(created_at DESC);

-- 3. Enable RLS
ALTER TABLE public.score_events ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read score records for leaderboard
DROP POLICY IF EXISTS "Authenticated users can view score events"
ON public.score_events;

CREATE POLICY "Authenticated users can view score events"
ON public.score_events
FOR SELECT
TO authenticated
USING (true);

-- 4. Remove direct modification permissions
REVOKE ALL ON public.score_events FROM anon, authenticated;

-- Restore read permission for authenticated users
GRANT SELECT ON public.score_events TO authenticated;

-- 5. Trigger function: award points after acceptance
CREATE OR REPLACE FUNCTION public.award_submission_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_points INTEGER;
BEGIN
    -- Only process a transition to accepted
    IF NEW.status = 'accepted'
       AND OLD.status IS DISTINCT FROM 'accepted' THEN

        SELECT c.points
        INTO v_points
        FROM public.challenges AS c
        WHERE c.id = NEW.challenge_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Challenge not found for submission.';
        END IF;

        IF v_points IS NULL OR v_points <= 0 THEN
            RAISE EXCEPTION 'Challenge points must be greater than zero.';
        END IF;

        -- Unique submission_id prevents duplicate awards
        INSERT INTO public.score_events (
            submission_id,
            challenge_id,
            user_id,
            awarded_points
        )
        VALUES (
            NEW.id,
            NEW.challenge_id,
            NEW.user_id,
            v_points
        )
        ON CONFLICT (submission_id) DO NOTHING;

    END IF;

    RETURN NEW;
END;
$$;

-- 6. Attach trigger to submissions
DROP TRIGGER IF EXISTS trigger_award_submission_points
ON public.submissions;

CREATE TRIGGER trigger_award_submission_points
AFTER UPDATE OF status
ON public.submissions
FOR EACH ROW
EXECUTE FUNCTION public.award_submission_points();

-- 7. Reload Supabase schema
NOTIFY pgrst, 'reload schema';