
-- ============================================
-- CODESQUAD: CHALLENGES MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS public.challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(150) NOT NULL,
    description TEXT,

    difficulty VARCHAR(20) NOT NULL
        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),

    category VARCHAR(80) NOT NULL,

    problem_url TEXT NOT NULL,

    points INTEGER NOT NULL DEFAULT 10
        CHECK (points > 0),

    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_by UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT challenge_dates_valid
        CHECK (
            start_at IS NULL
            OR end_at IS NULL
            OR end_at > start_at
        )
);

CREATE INDEX IF NOT EXISTS idx_challenges_active
ON public.challenges(is_active);

CREATE INDEX IF NOT EXISTS idx_challenges_difficulty
ON public.challenges(difficulty);

CREATE INDEX IF NOT EXISTS idx_challenges_created_at
ON public.challenges(created_at DESC);

ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

-- Remove existing policies with these names before recreating them.
DROP POLICY IF EXISTS "Authenticated users can view active challenges"
ON public.challenges;

DROP POLICY IF EXISTS "Creators can view their challenges"
ON public.challenges;

DROP POLICY IF EXISTS "Users can create challenges"
ON public.challenges;

DROP POLICY IF EXISTS "Creators can update their challenges"
ON public.challenges;

DROP POLICY IF EXISTS "Creators can delete their challenges"
ON public.challenges;

-- Authenticated users can view active challenges.
CREATE POLICY "Authenticated users can view active challenges"
ON public.challenges
FOR SELECT
TO authenticated
USING (is_active = TRUE);

-- Creators can also view their own inactive challenges.
CREATE POLICY "Creators can view their challenges"
ON public.challenges
FOR SELECT
TO authenticated
USING (created_by = (SELECT auth.uid()));

-- Authenticated users can create challenges for themselves.
CREATE POLICY "Users can create challenges"
ON public.challenges
FOR INSERT
TO authenticated
WITH CHECK (created_by = (SELECT auth.uid()));

-- Only the creator can update their challenge.
CREATE POLICY "Creators can update their challenges"
ON public.challenges
FOR UPDATE
TO authenticated
USING (created_by = (SELECT auth.uid()))
WITH CHECK (created_by = (SELECT auth.uid()));

-- Only the creator can delete their challenge.
CREATE POLICY "Creators can delete their challenges"
ON public.challenges
FOR DELETE
TO authenticated
USING (created_by = (SELECT auth.uid()));

-- Keep updated_at current.
DROP TRIGGER IF EXISTS challenges_updated_at
ON public.challenges;

CREATE TRIGGER challenges_updated_at
BEFORE UPDATE ON public.challenges
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.challenges
TO authenticated;

NOTIFY pgrst, 'reload schema';
