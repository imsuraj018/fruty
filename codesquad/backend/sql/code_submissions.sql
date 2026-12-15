-- CodeSquad: In-platform Code Submissions

CREATE TABLE IF NOT EXISTS public.code_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    language TEXT NOT NULL
        CHECK (
            language IN ('cpp', 'python', 'java', 'javascript')
        ),

    source_code TEXT NOT NULL
        CHECK (char_length(source_code) BETWEEN 1 AND 50000),

    status TEXT NOT NULL DEFAULT 'evaluating'
        CHECK (
            status IN (
                'evaluating',
                'accepted',
                'rejected',
                'compile_error',
                'runtime_error',
                'time_limit_exceeded',
                'evaluation_error'
            )
        ),

    total_test_cases INTEGER NOT NULL DEFAULT 0
        CHECK (total_test_cases >= 0),

    passed_test_cases INTEGER NOT NULL DEFAULT 0
        CHECK (passed_test_cases >= 0),

    earned_points INTEGER NOT NULL DEFAULT 0
        CHECK (earned_points >= 0),

    execution_time_seconds NUMERIC(10, 3),
    memory_used_kb INTEGER,

    error_message TEXT,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    evaluated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS
    idx_code_submissions_user_id
ON public.code_submissions(user_id);

CREATE INDEX IF NOT EXISTS
    idx_code_submissions_challenge_id
ON public.code_submissions(challenge_id);

CREATE INDEX IF NOT EXISTS
    idx_code_submissions_user_challenge
ON public.code_submissions(user_id, challenge_id);

CREATE INDEX IF NOT EXISTS
    idx_code_submissions_submitted_at
ON public.code_submissions(submitted_at DESC);

ALTER TABLE public.code_submissions
ENABLE ROW LEVEL SECURITY;

-- Access will be handled by the authenticated backend.
REVOKE ALL ON TABLE public.code_submissions
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.code_submissions
TO service_role;