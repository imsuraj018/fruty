
CREATE OR REPLACE FUNCTION public.get_competition_leaderboard(
    p_competition_id UUID
)
RETURNS TABLE (
    team_id UUID,
    team_name TEXT,
    total_points BIGINT,
    accepted_submissions BIGINT,
    member_count BIGINT,
    team_rank BIGINT
)
LANGUAGE SQL
STABLE
AS $$
    WITH competition_period AS (
        SELECT start_at, end_at
        FROM public.competitions
        WHERE id = p_competition_id
    ),
    team_totals AS (
        SELECT
            ct.team_id,
            t.name AS team_name,

            COALESCE(SUM(se.awarded_points), 0)::BIGINT
                AS total_points,

            COUNT(DISTINCT se.id)::BIGINT
                AS accepted_submissions,

            COUNT(DISTINCT cm.user_id)::BIGINT
                AS member_count

        FROM public.competition_teams ct

        INNER JOIN public.teams t
            ON t.id = ct.team_id

        LEFT JOIN public.competition_members cm
            ON cm.competition_id = ct.competition_id
            AND cm.team_id = ct.team_id

        CROSS JOIN competition_period cp

        LEFT JOIN public.score_events se
            ON se.user_id = cm.user_id
            AND se.created_at >= cp.start_at
            AND se.created_at <= cp.end_at

        WHERE ct.competition_id = p_competition_id

        GROUP BY ct.team_id, t.name
    )
    SELECT
        tt.team_id,
        tt.team_name,
        tt.total_points,
        tt.accepted_submissions,
        tt.member_count,

        DENSE_RANK() OVER (
            ORDER BY tt.total_points DESC
        )::BIGINT AS team_rank

    FROM team_totals tt

    ORDER BY
        tt.total_points DESC,
        tt.team_name ASC;
$$;

GRANT EXECUTE ON FUNCTION
    public.get_competition_leaderboard(UUID)
TO authenticated;
