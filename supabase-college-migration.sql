-- JNKVV Language Lab: store the selected college on each profile.
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS college text;

CREATE OR REPLACE FUNCTION public.handle_new_language_lab_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, roll_number, role, college)
  VALUES (
    NEW.id,
    NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
    NULLIF(NEW.raw_user_meta_data ->> 'roll_number', ''),
    'student',
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'college', ''), 'College of Agriculture, Powarkheda')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
