
-- ============================================
-- CODESQUAD: TEAM MEMBERSHIP MANAGEMENT
-- ============================================

-- 1. HELPER FUNCTION
-- Allows a logged-in user to check membership
-- without causing recursive RLS policy evaluation.

CREATE OR REPLACE FUNCTION public.is_team_member(
    p_team_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.team_members tm
        WHERE tm.team_id = p_team_id
          AND tm.user_id = (SELECT auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION public.is_team_member(UUID)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_team_member(UUID)
TO authenticated;


-- 2. ALLOW TEAM MEMBERS TO VIEW
-- OTHER MEMBERS OF THEIR OWN TEAM.

DROP POLICY IF EXISTS
"Team members can view team memberships"
ON public.team_members;

CREATE POLICY "Team members can view team memberships"
ON public.team_members
FOR SELECT
TO authenticated
USING (
    public.is_team_member(team_id)
);


-- 3. LEAVE TEAM FUNCTION
-- Members can leave.
-- Owners must transfer ownership before leaving.

CREATE OR REPLACE FUNCTION public.leave_team(
    p_team_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_role TEXT;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT role
    INTO v_role
    FROM public.team_members
    WHERE team_id = p_team_id
      AND user_id = v_user_id;

    IF v_role IS NULL THEN
        RAISE EXCEPTION 'You are not a member of this team';
    END IF;

    IF v_role = 'owner' THEN
        RAISE EXCEPTION
            'Team owners cannot leave until ownership is transferred';
    END IF;

    DELETE FROM public.team_members
    WHERE team_id = p_team_id
      AND user_id = v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.leave_team(UUID)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.leave_team(UUID)
TO authenticated;


-- 4. RELOAD SUPABASE API SCHEMA

NOTIFY pgrst, 'reload schema';
