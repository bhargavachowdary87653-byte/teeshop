"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit, Trash2 } from "lucide-react"

const initialProducts = [
  {
    id: 1,
    name: "Classic Cotton Tee",
    price: 29.99,
    image: "/placeholder-uz3ho.png",
    category: "Basic",
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black", "Gray"],
    featured: true,
    stock: 50,
    description: "Comfortable classic cotton t-shirt perfect for everyday wear.",
  },
  {
    id: 2,
    name: "Vintage Graphic Tee",
    price: 34.99,
    image: "/placeholder-wng2s.png",
    category: "Graphic",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Navy", "Burgundy"],
    featured: false,
    stock: 30,
    description: "Retro-inspired graphic tee with vintage design elements.",
  },
  {
    id: 3,
    name: "Premium Organic Tee",
    price: 39.99,
    image: "/organic-cotton-tee.png",
    category: "Premium",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Forest Green", "Earth Brown", "Ocean Blue"],
    featured: true,
    stock: 25,
    description: "Eco-friendly organic cotton t-shirt with premium quality.",
  },
  {
    id: 4,
    name: "Minimalist Logo Tee",
    price: 32.99,
    image: "/minimalist-logo-tshirt.png",
    category: "Logo",
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black", "Light Gray"],
    featured: false,
    stock: 40,
    description: "Clean minimalist design with subtle logo placement.",
  },
  {
    id: 5,
    name: "Athletic Performance Tee",
    price: 44.99,
    image: "/placeholder-g1rzk.png",
    category: "Athletic",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "Navy", "Charcoal"],
    featured: true,
    stock: 35,
    description: "High-performance athletic tee with moisture-wicking technology.",
  },
  {
    id: 6,
    name: "Artistic Print Tee",
    price: 36.99,
    image: "/colorful-art-tee.png",
    category: "Artistic",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Multi-Color", "Black Base", "White Base"],
    featured: false,
    stock: 20,
    description: "Unique artistic print design for creative expression.",
  },
]

export function ProductManager() {
  const [products, setProducts] = useState<any[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    image: "",
    category: "",
    description: "",
    stock: "",
    featured: false,
    sizes: [] as string[],
    colors: [] as string[],
  })

  const categories = ["Basic", "Graphic", "Premium", "Logo", "Athletic", "Artistic"]
  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"]
  const availableColors = ["White", "Black", "Gray", "Navy", "Red", "Blue", "Green", "Yellow"]

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      image: "",
      category: "",
      description: "",
      stock: "",
      featured: false,
      sizes: [],
      colors: [],
    })
    setEditingProduct(null)
  }

  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      price: product.price.toString(),
      image: product.image || "",
      category: product.category,
      description: product.description,
      stock: product.stock.toString(),
      featured: product.featured,
      sizes: product.sizes,
      colors: product.colors,
    })
    setIsDialogOpen(true)
  }

  useEffect(() => {
    import("@/lib/api").then(({ apiFetch }) => {
      apiFetch<any[]>("/products/")
        .then(setProducts)
        .catch(() => setProducts([]))
    })
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name: formData.name,
      price: Number.parseFloat(formData.price),
      image: formData.image || "/placeholder.svg",
      category: formData.category,
      description: formData.description,
      stock: Number.parseInt(formData.stock),
      featured: formData.featured,
      sizes: formData.sizes,
      colors: formData.colors,
    }

    import("@/lib/api").then(({ apiFetch }) => {
      const req = editingProduct
        ? apiFetch(`/products/${editingProduct.id}`, { method: "PUT", body: JSON.stringify(payload) }, true)
        : apiFetch(`/products/`, { method: "POST", body: JSON.stringify(payload) }, true)
      req
        .then(() => apiFetch<any[]>("/products/").then(setProducts))
        .finally(() => {
          setIsDialogOpen(false)
          resetForm()
        })
    })
  }

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return
    import("@/lib/api").then(({ apiFetch }) => {
      apiFetch(`/products/${id}`, { method: "DELETE" }, true)
        .then(() => apiFetch<any[]>("/products/").then(setProducts))
        .catch(() => {})
    })
  }

  const toggleSize = (size: string) => {
    setFormData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size) ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size],
    }))
  }

  const toggleColor = (color: string) => {
    setFormData((prev) => ({
      ...prev,
      colors: prev.colors.includes(color) ? prev.colors.filter((c) => c !== color) : [...prev.colors, color],
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Product Management</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              import("@/lib/api").then(({ apiFetch }) => {
                apiFetch("/products/import-sample", { method: "POST" }, true)
                  .then(() => apiFetch<any[]>("/products/").then(setProducts))
                  .catch(() => {})
              })
            }}
          >
            Import sample data
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="image">Image URL</Label>
                <Input
                  id="image"
                  placeholder="/my-shirt.png or https://..."
                  value={formData.image}
                  onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                />
                <div className="mt-2 flex items-center gap-2">
                  <label className="text-sm font-medium">or upload:</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const body = new FormData()
                      body.append("file", file)
                      const res = await fetch(`${API_BASE_URL}/uploads/`, { method: "POST", body })
                      if (res.ok) {
                        const json = await res.json()
                        const absoluteUrl = json.url?.startsWith("/") ? `${API_BASE_URL}${json.url}` : json.url
                        setFormData((prev) => ({ ...prev, image: absoluteUrl }))
                      }
                    }}
                  />
                </div>
                {formData.image && (
                  <img
                    src={formData.image?.startsWith("/uploads/") ? `${API_BASE_URL}${formData.image}` : formData.image}
                    alt="preview"
                    className="mt-3 h-24 w-24 object-cover rounded-md"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="stock">Stock Quantity</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label>Available Sizes</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {availableSizes.map((size) => (
                    <Button
                      key={size}
                      type="button"
                      variant={formData.sizes.includes(size) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Available Colors</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {availableColors.map((color) => (
                    <Button
                      key={color}
                      type="button"
                      variant={formData.colors.includes(color) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleColor(color)}
                    >
                      {color}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                />
                <Label htmlFor="featured">Featured Product</Label>
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingProduct ? "Update Product" : "Add Product"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => handleEdit(product)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => handleDelete(product.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <img
                src={
                  product.image
                    ? (product.image.startsWith("/uploads/") ? `${API_BASE_URL}${product.image}` : product.image)
                    : "/placeholder.svg"
                }
                alt={product.name}
                className="w-full h-32 object-cover rounded-md"
              />
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-primary">${product.price}</span>
                <Badge variant="outline">{product.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{product.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span>Stock: {product.stock}</span>
                {product.featured && <Badge>Featured</Badge>}
              </div>
              <div className="flex gap-1 flex-wrap">
                {product.sizes.map((size) => (
                  <Badge key={size} variant="outline" className="text-xs">
                    {size}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
