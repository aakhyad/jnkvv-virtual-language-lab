-- JNKVV Language Lab: secure admin approval dashboard
-- Run in Supabase Dashboard > SQL Editor > New query.
-- Requires profiles.role and profiles.approval_status plus the existing is_lab_approver() function.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS college text,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz;

-- Only authorised approvers (admin/teacher, as defined by is_lab_approver())
-- may view all profiles. Students retain their own-profile SELECT policy.
DROP POLICY IF EXISTS "Approvers can view all student profiles" ON public.profiles;
CREATE POLICY "Approvers can view all student profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.is_lab_approver());

-- The function rechecks authority on the server. A browser user cannot approve
-- registrations merely by changing client-side code.
CREATE OR REPLACE FUNCTION public.review_student_registration(
  p_student_id uuid,
  p_decision text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_lab_approver() THEN
    RAISE EXCEPTION 'Not authorised to review student registrations';
  END IF;

  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Decision must be approved or rejected';
  END IF;

  UPDATE public.profiles
  SET approval_status = p_decision,
      approved_at = CASE WHEN p_decision = 'approved' THEN now() ELSE NULL END
  WHERE id = p_student_id
    AND role = 'student'
    AND approval_status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending student application not found';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.review_student_registration(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_student_registration(uuid, text) TO authenticated;
