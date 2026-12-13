-- ============================================
-- CODESQUAD: SUBMISSION REVIEW SYSTEM
-- ============================================

CREATE OR REPLACE FUNCTION public.review_submission(
    p_submission_id UUID,
    p_status TEXT,
    p_feedback TEXT DEFAULT NULL
)
RETURNS public.submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_submission public.submissions;
    v_challenge_creator UUID;
BEGIN
    -- Only authenticated users can review
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    -- Only accepted or rejected statuses are allowed
    IF p_status NOT IN ('accepted', 'rejected') THEN
        RAISE EXCEPTION 'Invalid review status.';
    END IF;

    -- Find the challenge creator
    SELECT c.created_by
    INTO v_challenge_creator
    FROM public.challenges AS c
    INNER JOIN public.submissions AS s
        ON s.challenge_id = c.id
    WHERE s.id = p_submission_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Submission not found.';
    END IF;

    -- Only the challenge creator can review
    IF v_challenge_creator <> auth.uid() THEN
        RAISE EXCEPTION 'You are not authorized to review this submission.';
    END IF;

    -- Update only pending submissions
    UPDATE public.submissions
    SET
        status = p_status,
        reviewed_at = NOW(),
        reviewed_by = auth.uid(),
        review_feedback = NULLIF(TRIM(p_feedback), '')
    WHERE id = p_submission_id
      AND status = 'pending'
    RETURNING * INTO v_submission;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'This submission has already been reviewed.';
    END IF;

    RETURN v_submission;
END;
$$;

-- Restrict execution to authenticated users
REVOKE ALL ON FUNCTION public.review_submission(UUID, TEXT, TEXT)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.review_submission(UUID, TEXT, TEXT)
TO authenticated;

NOTIFY pgrst, 'reload schema';