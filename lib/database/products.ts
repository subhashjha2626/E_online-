import { createClient } from "../supabase/client"

export interface Product {
  id: string
  shop_id: string
  name: string
  description?: string
  price: number
  image_url?: string
  category?: string
  stock_quantity: number
  is_available: boolean
  created_at: string
}

export async function saveProductToDatabase(productData: {
  shop_id: string
  name: string
  description?: string
  price: number
  image_url?: string
  category?: string
  stock_quantity?: number
}) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("products")
      .insert([
        {
          shop_id: productData.shop_id,
          name: productData.name,
          description: productData.description,
          price: productData.price,
          image_url: productData.image_url,
          category: productData.category,
          stock_quantity: productData.stock_quantity || 0,
          is_available: true,
        },
      ])
      .select()

    if (error) {
      console.error("Error saving product to database:", error)
      throw error
    }

    console.log("Product saved to database:", data)
    return data[0]
  } catch (error) {
    console.error("Error saving product to database:", error)
    throw error
  }
}

export async function getProductsByShopId(shopId: string): Promise<Product[]> {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_available", true)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching products:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Error fetching products:", error)
    return []
  }
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_available", true)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching all products:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Error fetching all products:", error)
    return []
  }
}
