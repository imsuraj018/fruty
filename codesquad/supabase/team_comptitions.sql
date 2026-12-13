
-- =========================================================
-- CODESQUAD: TEAM COMPETITIONS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.competitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(120) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    max_teams INTEGER NOT NULL DEFAULT 20,
    status TEXT NOT NULL DEFAULT 'upcoming'
        CHECK (status IN ('upcoming', 'active', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT competition_dates_valid CHECK (end_at > start_at),
    CONSTRAINT competition_max_teams_valid CHECK (max_teams > 0)
);

CREATE TABLE IF NOT EXISTS public.competition_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID NOT NULL
        REFERENCES public.competitions(id) ON DELETE CASCADE,
    team_id UUID NOT NULL
        REFERENCES public.teams(id) ON DELETE CASCADE,
    registered_by UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (competition_id, team_id)
);

-- Snapshot of the team's members at registration time.
CREATE TABLE IF NOT EXISTS public.competition_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID NOT NULL
        REFERENCES public.competitions(id) ON DELETE CASCADE,
    team_id UUID NOT NULL
        REFERENCES public.teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (competition_id, user_id),
    UNIQUE (competition_id, team_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_competitions_start
ON public.competitions(start_at);

CREATE INDEX IF NOT EXISTS idx_competitions_creator
ON public.competitions(created_by);

CREATE INDEX IF NOT EXISTS idx_competition_teams_competition
ON public.competition_teams(competition_id);

CREATE INDEX IF NOT EXISTS idx_competition_members_user
ON public.competition_members(user_id, competition_id);

ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_members ENABLE ROW LEVEL SECURITY;

-- Remove policies with these names first, making this section
-- safe to run again.
DROP POLICY IF EXISTS "Authenticated users can view competitions"
ON public.competitions;

DROP POLICY IF EXISTS "Users can create their own competitions"
ON public.competitions;

DROP POLICY IF EXISTS "Creators can update their competitions"
ON public.competitions;

DROP POLICY IF EXISTS "Creators can delete their competitions"
ON public.competitions;

DROP POLICY IF EXISTS "Authenticated users can view competition teams"
ON public.competition_teams;

DROP POLICY IF EXISTS "Authenticated users can view competition members"
ON public.competition_members;

CREATE POLICY "Authenticated users can view competitions"
ON public.competitions
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Users can create their own competitions"
ON public.competitions
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators can update their competitions"
ON public.competitions
FOR UPDATE TO authenticated
USING (auth.uid() = created_by)
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators can delete their competitions"
ON public.competitions
FOR DELETE TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Authenticated users can view competition teams"
ON public.competition_teams
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view competition members"
ON public.competition_members
FOR SELECT TO authenticated
USING (true);

-- Team registration is performed only through this function.
-- It verifies team ownership/admin access, competition dates,
-- capacity, and prevents a user from registering twice via
-- different teams in the same competition.

CREATE OR REPLACE FUNCTION public.register_team_for_competition(
    p_competition_id UUID,
    p_team_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_competition public.competitions%ROWTYPE;
    v_team_role TEXT;
    v_team_count INTEGER;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'You must be logged in to register a team.';
    END IF;

    SELECT *
    INTO v_competition
    FROM public.competitions
    WHERE id = p_competition_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Competition not found.';
    END IF;

    IF v_competition.status <> 'upcoming' THEN
        RAISE EXCEPTION 'This competition is not accepting registrations.';
    END IF;

    IF NOW() >= v_competition.start_at THEN
        RAISE EXCEPTION 'Registration has closed because the competition has started.';
    END IF;

    SELECT role
    INTO v_team_role
    FROM public.team_members
    WHERE team_id = p_team_id
      AND user_id = v_user_id;

    IF NOT FOUND OR v_team_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'Only a team owner or admin can register this team.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.competition_teams
        WHERE competition_id = p_competition_id
          AND team_id = p_team_id
    ) THEN
        RAISE EXCEPTION 'This team is already registered.';
    END IF;

    SELECT COUNT(*)
    INTO v_team_count
    FROM public.competition_teams
    WHERE competition_id = p_competition_id;

    IF v_team_count >= v_competition.max_teams THEN
        RAISE EXCEPTION 'This competition has reached its team limit.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.team_members
        WHERE team_id = p_team_id
    ) THEN
        RAISE EXCEPTION 'This team has no members.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.team_members tm
        JOIN public.competition_members cm
          ON cm.user_id = tm.user_id
         AND cm.competition_id = p_competition_id
        WHERE tm.team_id = p_team_id
    ) THEN
        RAISE EXCEPTION 'One or more team members are already registered with another team in this competition.';
    END IF;

    INSERT INTO public.competition_teams (
        competition_id,
        team_id,
        registered_by
    )
    VALUES (
        p_competition_id,
        p_team_id,
        v_user_id
    );

    INSERT INTO public.competition_members (
        competition_id,
        team_id,
        user_id
    )
    SELECT
        p_competition_id,
        p_team_id,
        user_id
    FROM public.team_members
    WHERE team_id = p_team_id;

    RETURN jsonb_build_object(
        'success', true,
        'message', 'Team registered successfully.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.register_team_for_competition(UUID, UUID)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.register_team_for_competition(UUID, UUID)
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.competitions TO authenticated;

GRANT SELECT ON public.competition_teams TO authenticated;
GRANT SELECT ON public.competition_members TO authenticated;

NOTIFY pgrst, 'reload schema';
