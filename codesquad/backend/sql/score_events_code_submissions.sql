
-- CodeSquad: Score events for both LeetCode and in-platform submissions

-- 1. Allow score events to reference either submission type.
ALTER TABLE public.score_events
ADD COLUMN IF NOT EXISTS code_submission_id UUID;

ALTER TABLE public.score_events
ALTER COLUMN submission_id DROP NOT NULL;

-- 2. Add the code submission foreign key.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'score_events_code_submission_id_fkey'
          AND conrelid = 'public.score_events'::regclass
    ) THEN
        ALTER TABLE public.score_events
        ADD CONSTRAINT score_events_code_submission_id_fkey
        FOREIGN KEY (code_submission_id)
        REFERENCES public.code_submissions(id)
        ON DELETE CASCADE;
    END IF;
END $$;

-- 3. Prevent duplicate scoring for the same code submission.
CREATE UNIQUE INDEX IF NOT EXISTS
    idx_score_events_code_submission_unique
ON public.score_events(code_submission_id)
WHERE code_submission_id IS NOT NULL;

-- 4. Every score event must reference exactly one submission type.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'score_events_exactly_one_submission_check'
          AND conrelid = 'public.score_events'::regclass
    ) THEN
        ALTER TABLE public.score_events
        ADD CONSTRAINT score_events_exactly_one_submission_check
        CHECK (
            (submission_id IS NOT NULL AND code_submission_id IS NULL)
            OR
            (submission_id IS NULL AND code_submission_id IS NOT NULL)
        );
    END IF;
END $$;

-- 5. Award challenge points when a code submission becomes accepted.
CREATE OR REPLACE FUNCTION public.award_code_submission_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_points INTEGER;
BEGIN
    -- Only award points on the first transition to accepted.
    IF NEW.status = 'accepted'
       AND OLD.status IS DISTINCT FROM 'accepted' THEN

        SELECT c.points
        INTO v_points
        FROM public.challenges AS c
        WHERE c.id = NEW.challenge_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Challenge not found for code submission.';
        END IF;

        IF v_points IS NULL OR v_points <= 0 THEN
            RAISE EXCEPTION 'Challenge points must be greater than zero.';
        END IF;

        INSERT INTO public.score_events (
            submission_id,
            code_submission_id,
            challenge_id,
            user_id,
            awarded_points
        )
        VALUES (
            NULL,
            NEW.id,
            NEW.challenge_id,
            NEW.user_id,
            v_points
        )
        ON CONFLICT DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

-- 6. Attach the trigger to code_submissions.
DROP TRIGGER IF EXISTS trigger_award_code_submission_points
ON public.code_submissions;

CREATE TRIGGER trigger_award_code_submission_points
AFTER UPDATE OF status
ON public.code_submissions
FOR EACH ROW
WHEN (NEW.status = 'accepted')
EXECUTE FUNCTION public.award_code_submission_points();

-- 7. Refresh the Supabase API schema cache.
NOTIFY pgrst, 'reload schema';
