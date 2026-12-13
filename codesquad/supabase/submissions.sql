
-- ============================================
-- CODESQUAD: CHALLENGE SUBMISSIONS
-- ============================================

CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    submission_url TEXT NOT NULL,

    notes TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'rejected')),

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,

    review_feedback TEXT,

    CONSTRAINT submission_url_not_empty
        CHECK (length(trim(submission_url)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_submissions_user
ON public.submissions(user_id);

CREATE INDEX IF NOT EXISTS idx_submissions_challenge
ON public.submissions(challenge_id);

CREATE INDEX IF NOT EXISTS idx_submissions_status
ON public.submissions(status);

CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at
ON public.submissions(submitted_at DESC);

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own submissions"
ON public.submissions;

DROP POLICY IF EXISTS "Challenge creators can view submissions"
ON public.submissions;

DROP POLICY IF EXISTS "Users can submit their own solutions"
ON public.submissions;

-- A user can see their own submission history.
CREATE POLICY "Users can view their own submissions"
ON public.submissions
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- The creator of a challenge can see submissions for that challenge.
CREATE POLICY "Challenge creators can view submissions"
ON public.submissions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.challenges c
        WHERE c.id = submissions.challenge_id
          AND c.created_by = (SELECT auth.uid())
    )
);

-- Users can submit solutions only under their own account.
CREATE POLICY "Users can submit their own solutions"
ON public.submissions
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.challenges c
        WHERE c.id = submissions.challenge_id
          AND c.is_active = TRUE
    )
);

-- Users cannot directly change review status or delete submissions.
GRANT SELECT, INSERT
ON public.submissions
TO authenticated;

NOTIFY pgrst, 'reload schema';
