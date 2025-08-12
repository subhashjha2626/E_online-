-- Create a simple shops table for cross-device functionality
CREATE TABLE IF NOT EXISTS public.shops (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_name TEXT,
  owner_email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read shops (for cross-device discovery)
CREATE POLICY "Anyone can read shops" ON public.shops
  FOR SELECT USING (true);

-- Allow anyone to insert shops (for registration)
CREATE POLICY "Anyone can insert shops" ON public.shops
  FOR INSERT WITH CHECK (true);

-- Create index for location-based queries
CREATE INDEX IF NOT EXISTS shops_location_idx ON public.shops (latitude, longitude);
