-- Add available_balance field to profiles for tracking additional funds beyond monthly budget
ALTER TABLE public.profiles 
ADD COLUMN available_balance NUMERIC DEFAULT 0;