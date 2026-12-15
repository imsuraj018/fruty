-- CodeSquad: Extend Score Events for Code Submissions

-- Allow a score event to reference a code submission.
ALTER TABLE public.score_events
ADD COLUMN IF NOT EXISTS code_submission_id UUID;

-- Existing LeetCode submission_id becomes optional.
ALTER TABLE public.score_events
ALTER COLUMN submission_id DROP NOT NULL;

-- Add foreign key to code_submissions.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'score_events_code_submission_id_fkey'
    ) THEN
        ALTER TABLE public.score_events
        ADD CONSTRAINT score_events_code_submission_id_fkey
        FOREIGN KEY (code_submission_id)
        REFERENCES public.code_submissions(id)
        ON DELETE CASCADE;
    END IF;
END $$;

-- Prevent duplicate scoring for the same code submission.
CREATE UNIQUE INDEX IF NOT EXISTS
    idx_score_events_code_submission_unique
ON public.score_events(code_submission_id)
WHERE code_submission_id IS NOT NULL;

-- Every score event must reference exactly one submission type.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'score_events_exactly_one_submission_check'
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