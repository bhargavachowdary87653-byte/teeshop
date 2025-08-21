import { apiFetch } from "@/lib/api"

export interface Product {
  id: number
  name: string
  price: number
  image?: string
  category?: string
  sizes: string[]
  colors: string[]
  featured: boolean
  stock: number
  description?: string
}

export const productsService = {
  async getAll(): Promise<Product[]> {
    return apiFetch<Product[]>("/products/")
  },
  async getById(id: number): Promise<Product> {
    return apiFetch<Product>(`/products/${id}`)
  },
}


