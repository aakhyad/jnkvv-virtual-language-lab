-- Run this in Supabase SQL Editor.
-- Allows only profiles with role = 'admin' to delete learning-time records.
-- Keep your existing SELECT/INSERT policies; this adds a separate DELETE policy.

ALTER TABLE public.learning_time_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can delete learning time logs" ON public.learning_time_logs;
CREATE POLICY "Admins can delete learning time logs"
ON public.learning_time_logs
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  )
);
