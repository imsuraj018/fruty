-- CodeSquad: Challenge Test Cases
-- Run this migration in Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.challenge_test_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id)
        ON DELETE CASCADE,

    input TEXT NOT NULL DEFAULT '',
    expected_output TEXT NOT NULL,

    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,

    points INTEGER NOT NULL DEFAULT 1
        CHECK (points >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS
    idx_challenge_test_cases_challenge_id
ON public.challenge_test_cases(challenge_id);

ALTER TABLE public.challenge_test_cases
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.challenge_test_cases
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.challenge_test_cases
TO service_role;