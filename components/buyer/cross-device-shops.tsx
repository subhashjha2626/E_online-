"use client"

import { useState, useEffect } from "react"
import { useStore } from "../../context/store-context"
import { getShopsFromDatabase } from "../../lib/database/shop-sync"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, Star } from "lucide-react"

export default function CrossDeviceShops() {
  const { shops: localShops } = useStore()
  const [databaseShops, setDatabaseShops] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDatabaseShops() {
      try {
        const result = await getShopsFromDatabase()
        if (result.success) {
          setDatabaseShops(result.shops)
        }
      } catch (error) {
        console.error("Error fetching database shops:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDatabaseShops()
  }, [])

  const allShops = [...localShops]
  databaseShops.forEach((dbShop) => {
    if (!localShops.find((localShop) => localShop.id === dbShop.id)) {
      allShops.push(dbShop)
    }
  })

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading shops...</p>
      </div>
    )
  }

  if (allShops.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No shops found nearby</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Available Shops ({allShops.length})</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allShops.map((shop) => (
          <Card key={shop.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={shop.logo || "/placeholder.svg"}
                  alt={shop.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold">{shop.name}</h4>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin className="w-3 h-3" />
                    <span>
                      {shop.location.city}, {shop.location.state}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">{shop.description}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm">4.5</span>
                </div>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                  {shop.isVerified ? "Verified" : "New"}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
