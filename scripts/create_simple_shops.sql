-- Create a simple shops table for cross-device functionality
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  owner_name TEXT,
  phone TEXT,
  address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  logo TEXT,
  banner TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read shops (for cross-device discovery)
CREATE POLICY "Anyone can read shops" ON public.shops FOR SELECT USING (true);

-- Allow anyone to insert shops (for now, to keep it simple)
CREATE POLICY "Anyone can insert shops" ON public.shops FOR INSERT WITH CHECK (true);
