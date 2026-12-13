
-- ============================================
-- CODESQUAD: CHALLENGE SUBMISSIONS
-- ============================================

CREATE TABLE IF NOT EXISTS public.challenge_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    solution_url TEXT NOT NULL,

    notes TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),

    awarded_points INTEGER NOT NULL DEFAULT 0
        CHECK (awarded_points >= 0),

    reviewed_by UUID
        REFERENCES auth.users(id) ON DELETE SET NULL,

    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT submission_review_consistency CHECK (
        (status = 'pending' AND reviewed_at IS NULL)
        OR
        (status IN ('approved', 'rejected') AND reviewed_at IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_submissions_user
ON public.challenge_submissions(user_id);

CREATE INDEX IF NOT EXISTS idx_submissions_challenge
ON public.challenge_submissions(challenge_id);

CREATE INDEX IF NOT EXISTS idx_submissions_status
ON public.challenge_submissions(status);

CREATE INDEX IF NOT EXISTS idx_submissions_created
ON public.challenge_submissions(created_at DESC);

ALTER TABLE public.challenge_submissions
ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own submissions"
ON public.challenge_submissions;

DROP POLICY IF EXISTS "Users can submit their own solutions"
ON public.challenge_submissions;

-- A user can view only their own submissions.
CREATE POLICY "Users can view their own submissions"
ON public.challenge_submissions
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- A user can submit a solution only as themselves,
-- and only for an active challenge.
CREATE POLICY "Users can submit their own solutions"
ON public.challenge_submissions
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
    AND awarded_points = 0
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND EXISTS (
        SELECT 1
        FROM public.challenges c
        WHERE c.id = challenge_id
          AND c.is_active = TRUE
    )
);

-- No direct UPDATE or DELETE policies are provided.
-- Review actions will be implemented through a trusted
-- reviewer/admin workflow in a later step.

GRANT SELECT, INSERT
ON public.challenge_submissions
TO authenticated;

NOTIFY pgrst, 'reload schema';
