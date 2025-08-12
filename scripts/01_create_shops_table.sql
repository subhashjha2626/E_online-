-- Create shops table for storing seller shop information
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for location-based queries
CREATE INDEX IF NOT EXISTS idx_shops_location ON public.shops USING GIST (
  ll_to_earth(latitude, longitude)
);

-- Create index for user queries
CREATE INDEX IF NOT EXISTS idx_shops_user_id ON public.shops(user_id);

-- Enable Row Level Security
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Create policies for shops table
CREATE POLICY "Users can view all active shops" ON public.shops
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can insert their own shops" ON public.shops
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own shops" ON public.shops
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own shops" ON public.shops
  FOR DELETE USING (auth.uid() = user_id);
