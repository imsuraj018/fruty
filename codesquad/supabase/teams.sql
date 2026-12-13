
-- ============================================
-- CODESQUAD: TEAMS MODULE
-- ============================================

-- 1. TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(60) NOT NULL,
    description TEXT,

    invite_code VARCHAR(12) UNIQUE NOT NULL
        DEFAULT UPPER(
            SUBSTRING(
                REPLACE(gen_random_uuid()::TEXT, '-', ''),
                1,
                8
            )
        ),

    created_by UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT team_name_length
        CHECK (CHAR_LENGTH(TRIM(name)) >= 3)
);

-- 2. TEAM MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    team_id UUID NOT NULL
        REFERENCES public.teams(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    role VARCHAR(10) NOT NULL DEFAULT 'member',

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_team_role
        CHECK (role IN ('owner', 'admin', 'member')),

    CONSTRAINT unique_team_member
        UNIQUE (team_id, user_id)
);

-- 3. INDEXES
CREATE INDEX IF NOT EXISTS idx_teams_created_by
ON public.teams(created_by);

CREATE INDEX IF NOT EXISTS idx_team_members_user
ON public.team_members(user_id);

CREATE INDEX IF NOT EXISTS idx_team_members_team
ON public.team_members(team_id);

-- 4. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- 5. TEAMS SELECT POLICY
DROP POLICY IF EXISTS "Team members can view their teams"
ON public.teams;

CREATE POLICY "Team members can view their teams"
ON public.teams
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.team_members tm
        WHERE tm.team_id = teams.id
          AND tm.user_id = (SELECT auth.uid())
    )
);

-- 6. TEAM MEMBERS SELECT POLICY
DROP POLICY IF EXISTS "Users can view their own memberships"
ON public.team_members;

CREATE POLICY "Users can view their own memberships"
ON public.team_members
FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid())
);

-- No direct INSERT, UPDATE or DELETE policies are
-- provided. Membership changes happen through
-- controlled database functions.

-- 7. CREATE TEAM FUNCTION
CREATE OR REPLACE FUNCTION public.create_team(
    p_name TEXT,
    p_description TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_team public.teams%ROWTYPE;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_name IS NULL OR CHAR_LENGTH(TRIM(p_name)) < 3 THEN
        RAISE EXCEPTION 'Team name must contain at least 3 characters';
    END IF;

    IF CHAR_LENGTH(TRIM(p_name)) > 60 THEN
        RAISE EXCEPTION 'Team name cannot exceed 60 characters';
    END IF;

    INSERT INTO public.teams (
        name,
        description,
        created_by
    )
    VALUES (
        TRIM(p_name),
        NULLIF(TRIM(p_description), ''),
        v_user_id
    )
    RETURNING * INTO v_team;

    INSERT INTO public.team_members (
        team_id,
        user_id,
        role
    )
    VALUES (
        v_team.id,
        v_user_id,
        'owner'
    );

    RETURN JSONB_BUILD_OBJECT(
        'id', v_team.id,
        'name', v_team.name,
        'description', v_team.description,
        'invite_code', v_team.invite_code,
        'created_by', v_team.created_by,
        'created_at', v_team.created_at
    );
END;
$$;

-- 8. JOIN TEAM FUNCTION
CREATE OR REPLACE FUNCTION public.join_team(
    p_invite_code TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_team_id UUID;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_invite_code IS NULL OR TRIM(p_invite_code) = '' THEN
        RAISE EXCEPTION 'Invite code is required';
    END IF;

    SELECT id
    INTO v_team_id
    FROM public.teams
    WHERE invite_code = UPPER(TRIM(p_invite_code));

    IF v_team_id IS NULL THEN
        RAISE EXCEPTION 'Invalid invite code';
    END IF;

    INSERT INTO public.team_members (
        team_id,
        user_id,
        role
    )
    VALUES (
        v_team_id,
        v_user_id,
        'member'
    )
    ON CONFLICT (team_id, user_id) DO NOTHING;
END;
$$;

-- 9. FUNCTION PERMISSIONS
REVOKE ALL ON FUNCTION public.create_team(TEXT, TEXT)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.join_team(TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_team(TEXT, TEXT)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.join_team(TEXT)
TO authenticated;

-- 10. RELOAD SUPABASE API SCHEMA
NOTIFY pgrst, 'reload schema';
