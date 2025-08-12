-- Create shops table for cross-device shop discovery
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    owner_email TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    phone TEXT,
    address TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for location-based queries
CREATE INDEX IF NOT EXISTS idx_shops_location ON public.shops USING gist (
    ll_to_earth(latitude, longitude)
);

-- Create index for owner queries
CREATE INDEX IF NOT EXISTS idx_shops_owner_email ON public.shops (owner_email);

-- Enable Row Level Security
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all users to read shops (for discovery)
CREATE POLICY "Anyone can view shops" ON public.shops
    FOR SELECT USING (true);

-- Create policy to allow users to insert their own shops
CREATE POLICY "Users can create shops" ON public.shops
    FOR INSERT WITH CHECK (true);

-- Create policy to allow users to update their own shops
CREATE POLICY "Users can update own shops" ON public.shops
    FOR UPDATE USING (owner_email = auth.jwt() ->> 'email');

-- Create products table for shop products
CREATE TABLE IF NOT EXISTS public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url TEXT,
    category TEXT,
    stock_quantity INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for shop products
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products (shop_id);

-- Enable RLS for products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Create policies for products
CREATE POLICY "Anyone can view products" ON public.products
    FOR SELECT USING (true);

CREATE POLICY "Shop owners can manage products" ON public.products
    FOR ALL USING (
        shop_id IN (
            SELECT id FROM public.shops WHERE owner_email = auth.jwt() ->> 'email'
        )
    );

-- Create function to calculate distance between two points
CREATE OR REPLACE FUNCTION public.calculate_distance(
    lat1 DOUBLE PRECISION,
    lon1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lon2 DOUBLE PRECISION
) RETURNS DOUBLE PRECISION AS $$
BEGIN
    RETURN (
        6371 * acos(
            cos(radians(lat1)) * cos(radians(lat2)) * cos(radians(lon2) - radians(lon1)) +
            sin(radians(lat1)) * sin(radians(lat2))
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Create function to find nearby shops
CREATE OR REPLACE FUNCTION public.get_nearby_shops(
    user_lat DOUBLE PRECISION,
    user_lon DOUBLE PRECISION,
    max_distance_km DOUBLE PRECISION DEFAULT 30
) RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    category TEXT,
    owner_email TEXT,
    owner_name TEXT,
    phone TEXT,
    address TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    distance_km DOUBLE PRECISION,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.name,
        s.description,
        s.category,
        s.owner_email,
        s.owner_name,
        s.phone,
        s.address,
        s.latitude,
        s.longitude,
        public.calculate_distance(user_lat, user_lon, s.latitude, s.longitude) as distance_km,
        s.created_at
    FROM public.shops s
    WHERE public.calculate_distance(user_lat, user_lon, s.latitude, s.longitude) <= max_distance_km
    ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql;
