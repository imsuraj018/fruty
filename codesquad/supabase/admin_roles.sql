
-- CodeSquad: Role-based access control

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (
        role IN ('admin', 'challenge_creator', 'user')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id
ON public.user_roles(user_id);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Secure role-checking function.
-- SECURITY DEFINER avoids recursive RLS checks on user_roles.
CREATE OR REPLACE FUNCTION public.has_app_role(
    _user_id UUID,
    _role TEXT
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = _role
    );
$$;

REVOKE ALL ON FUNCTION public.has_app_role(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_app_role(UUID, TEXT)
TO authenticated;

-- Users can read their own roles.
CREATE POLICY "Users can read own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    OR public.has_app_role(auth.uid(), 'admin')
);

-- Only existing admins can assign roles.
CREATE POLICY "Admins can insert roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
    public.has_app_role(auth.uid(), 'admin')
);

-- Only admins can update roles.
CREATE POLICY "Admins can update roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (
    public.has_app_role(auth.uid(), 'admin')
)
WITH CHECK (
    public.has_app_role(auth.uid(), 'admin')
);

-- Only admins can remove roles.
CREATE POLICY "Admins can delete roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (
    public.has_app_role(auth.uid(), 'admin')
);

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.user_roles TO authenticated;

-- IMPORTANT:
-- Assign the first admin manually using the Supabase SQL Editor.
-- Replace the email with your registered account email.

-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'admin'
-- FROM auth.users
-- WHERE email = 'YOUR_EMAIL@example.com'
-- ON CONFLICT (user_id, role) DO NOTHING;
