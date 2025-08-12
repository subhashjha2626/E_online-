import { createClient } from "../supabase/client"

export interface ShopData {
  id: string
  sellerId: string
  name: string
  description: string
  logo: string
  banner: string
  isVerified: boolean
  categories: string[]
  location: {
    address: string
    city: string
    state: string
    zipCode: string
    coordinates: { lat: number; lng: number }
  }
}

// Save shop to database (runs alongside local storage)
export async function saveShopToDatabase(shopData: ShopData) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("shops")
      .insert({
        id: shopData.id,
        name: shopData.name,
        description: shopData.description,
        owner_name: shopData.name, // Will be updated from form
        owner_email: "temp@example.com", // Will be updated when we have proper auth
        phone: "", // Will be filled from form data
        address: shopData.location.address,
        city: shopData.location.city,
        state: shopData.location.state,
        zip_code: shopData.location.zipCode,
        latitude: shopData.location.coordinates.lat,
        longitude: shopData.location.coordinates.lng,
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving shop to database:", error)
      return { success: false, error }
    }

    console.log("Shop saved to database successfully:", data)
    return { success: true, data }
  } catch (error) {
    console.error("Database error:", error)
    return { success: false, error }
  }
}

export async function getShopsFromDatabase() {
  try {
    const supabase = createClient()

    const { data, error } = await supabase.from("shops").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching shops from database:", error)
      return { success: false, error, shops: [] }
    }

    const shops: ShopData[] = data.map((shop: any) => ({
      id: shop.id,
      sellerId: shop.owner_email || "unknown",
      name: shop.name,
      description: shop.description || "A shop on ShopFlow!",
      logo: "/placeholder.svg?height=100&width=100",
      banner: "/placeholder.svg?height=800&width=300",
      isVerified: true,
      categories: ["General"],
      location: {
        address: shop.address || "",
        city: shop.city || "",
        state: shop.state || "",
        zipCode: shop.zip_code || "",
        coordinates: { lat: shop.latitude || 0, lng: shop.longitude || 0 },
      },
    }))

    return { success: true, shops }
  } catch (error) {
    console.error("Database error:", error)
    return { success: false, error, shops: [] }
  }
}

export async function getNearbyShopsFromDatabase(userLat: number, userLng: number, radiusKm = 30) {
  try {
    const supabase = createClient()

    // Simple distance calculation using basic math since we don't have the RPC function yet
    const { data, error } = await supabase.from("shops").select("*")

    if (error) {
      console.error("Error fetching nearby shops:", error)
      return { success: false, error, shops: [] }
    }

    // Filter shops by distance (simple calculation)
    const nearbyShops = data.filter((shop: any) => {
      if (!shop.latitude || !shop.longitude) return false

      const distance = calculateDistance(userLat, userLng, shop.latitude, shop.longitude)
      return distance <= radiusKm
    })

    const shops: ShopData[] = nearbyShops.map((shop: any) => ({
      id: shop.id,
      sellerId: shop.owner_email || "unknown",
      name: shop.name,
      description: shop.description || "A shop on ShopFlow!",
      logo: "/placeholder.svg?height=100&width=100",
      banner: "/placeholder.svg?height=800&width=300",
      isVerified: true,
      categories: ["General"],
      location: {
        address: shop.address || "",
        city: shop.city || "",
        state: shop.state || "",
        zipCode: shop.zip_code || "",
        coordinates: { lat: shop.latitude, lng: shop.longitude },
      },
    }))

    return { success: true, shops }
  } catch (error) {
    console.error("Database error:", error)
    return { success: false, error, shops: [] }
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Radius of the Earth in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c // Distance in kilometers
  return distance
}
