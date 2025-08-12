"use client"

import { useState } from "react"
import { MapPin, Star, Navigation } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useStore } from "../../context/store-context"
import { getNearbyShopsFromDatabase, type ShopData } from "../../lib/database/shop-sync"
import { useToast } from "@/components/ui/use-toast"

export default function EnhancedShopDiscovery() {
  const { shops: localShops } = useStore()
  const { toast } = useToast()
  const [databaseShops, setDatabaseShops] = useState<ShopData[]>([])
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [isLoadingShops, setIsLoadingShops] = useState(false)

  // Get user location
  const getUserLocation = async () => {
    setIsLoadingLocation(true)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        })
      })

      const location = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      }

      setUserLocation(location)

      toast({
        title: "Location detected",
        description: `Finding shops near you...`,
      })

      // Fetch database shops
      await fetchDatabaseShops(location.lat, location.lng)
    } catch (error) {
      console.error("Location error:", error)
      toast({
        title: "Location Error",
        description: "Unable to get your location. Showing local shops only.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingLocation(false)
    }
  }

  // Fetch shops from database
  const fetchDatabaseShops = async (lat: number, lng: number) => {
    setIsLoadingShops(true)
    try {
      const result = await getNearbyShopsFromDatabase(lat, lng, 30)
      if (result.success) {
        setDatabaseShops(result.shops)
        toast({
          title: "Shops loaded",
          description: `Found ${result.shops.length} shops from other devices nearby`,
        })
      }
    } catch (error) {
      console.error("Error fetching database shops:", error)
    } finally {
      setIsLoadingShops(false)
    }
  }

  // Calculate distance between two points
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371 // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLng = ((lng2 - lng1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  // Combine and deduplicate shops
  const allShops = [...localShops, ...databaseShops].reduce((unique, shop) => {
    if (!unique.find((s) => s.id === shop.id)) {
      unique.push(shop)
    }
    return unique
  }, [] as ShopData[])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Nearby Shops</h2>
        <Button onClick={getUserLocation} disabled={isLoadingLocation} className="bg-blue-600 hover:bg-blue-700">
          {isLoadingLocation ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Getting Location...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              <span>Find Nearby Shops</span>
            </div>
          )}
        </Button>
      </div>

      {isLoadingShops && (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading shops from database...</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allShops.map((shop) => {
          const distance =
            userLocation && shop.location?.coordinates
              ? calculateDistance(
                  userLocation.lat,
                  userLocation.lng,
                  shop.location.coordinates.lat,
                  shop.location.coordinates.lng,
                )
              : null

          return (
            <Card key={shop.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={shop.logo || "/placeholder.svg"}
                    alt={shop.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold">{shop.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MapPin className="w-3 h-3" />
                      <span>
                        {shop.location?.city}, {shop.location?.state}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">{shop.description}</p>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span>4.8</span>
                  </div>
                  {distance && (
                    <div className="flex items-center gap-1 text-blue-600">
                      <MapPin className="w-3 h-3" />
                      <span>{distance.toFixed(1)} km away</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 mt-2">
                  {shop.categories?.slice(0, 2).map((category) => (
                    <span key={category} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {category}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {allShops.length === 0 && !isLoadingShops && (
        <div className="text-center py-12">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No shops found</h3>
          <p className="text-gray-500 mb-4">
            {userLocation
              ? "No shops found in your area. Try expanding your search radius."
              : "Click 'Find Nearby Shops' to discover shops near you."}
          </p>
        </div>
      )}

      <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
        <p className="font-medium mb-1">Shop Discovery:</p>
        <p>• Local shops: {localShops.length} (from your device)</p>
        <p>• Database shops: {databaseShops.length} (from other devices)</p>
        <p>• Total unique shops: {allShops.length}</p>
      </div>
    </div>
  )
}
