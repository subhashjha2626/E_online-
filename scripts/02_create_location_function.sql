-- Create function to find nearby shops based on location
CREATE OR REPLACE FUNCTION get_nearby_shops(
  user_lat DECIMAL(10, 8),
  user_lng DECIMAL(11, 8),
  max_distance_km INTEGER DEFAULT 30
)
RETURNS TABLE (
  id UUID,
  shop_name TEXT,
  description TEXT,
  category TEXT,
  phone TEXT,
  address TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  distance_km DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE SQL
STABLE
AS $$
  SELECT 
    s.id,
    s.shop_name,
    s.description,
    s.category,
    s.phone,
    s.address,
    s.latitude,
    s.longitude,
    ROUND(
      (6371 * acos(
        cos(radians(user_lat)) * 
        cos(radians(s.latitude)) * 
        cos(radians(s.longitude) - radians(user_lng)) + 
        sin(radians(user_lat)) * 
        sin(radians(s.latitude))
      ))::DECIMAL, 2
    ) AS distance_km,
    s.created_at
  FROM public.shops s
  WHERE s.is_active = true
    AND (6371 * acos(
      cos(radians(user_lat)) * 
      cos(radians(s.latitude)) * 
      cos(radians(s.longitude) - radians(user_lng)) + 
      sin(radians(user_lat)) * 
      sin(radians(s.latitude))
    )) <= max_distance_km
  ORDER BY distance_km ASC;
$$;
