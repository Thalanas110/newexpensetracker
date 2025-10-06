-- Add vendor field to expenses table for tracking where money is spent
ALTER TABLE public.expenses 
ADD COLUMN vendor TEXT;