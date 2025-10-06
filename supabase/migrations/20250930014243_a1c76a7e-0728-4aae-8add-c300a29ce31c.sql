-- Fix security warnings by setting search_path for functions
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_default_categories()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.expense_categories (user_id, name, icon, color) VALUES
    (NEW.user_id, 'Food & Dining', '🍽️', '#ff6b35'),
    (NEW.user_id, 'Transportation', '🚗', '#4a90e2'),
    (NEW.user_id, 'Shopping', '🛍️', '#7b68ee'),
    (NEW.user_id, 'Entertainment', '🎬', '#50c878'),
    (NEW.user_id, 'Bills & Utilities', '📋', '#ffa500'),
    (NEW.user_id, 'Healthcare', '🏥', '#ff69b4'),
    (NEW.user_id, 'Travel', '✈️', '#20b2aa'),
    (NEW.user_id, 'Education', '📚', '#dda0dd');
  RETURN NEW;
END;
$$;