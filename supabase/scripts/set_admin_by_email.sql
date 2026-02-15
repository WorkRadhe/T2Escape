-- Run this in Supabase SQL Editor to make a user admin by their login email.
-- Replace 'workradhethakur@gmail.com' with the exact email you use to log in.

-- Ensures a profile exists for that auth user and sets role = 'admin'
-- (creates profile if missing, e.g. if user was added before the trigger existed)
INSERT INTO public.profiles (id, email, full_name, role)
SELECT u.id, u.email, COALESCE(u.raw_user_meta_data->>'full_name', u.email), 'admin'
FROM auth.users u
WHERE u.email = 'workradhethakur@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- Verify: you should see one row with role = 'admin'
-- SELECT id, email, full_name, role FROM public.profiles WHERE email = 'workradhethakur@gmail.com';
