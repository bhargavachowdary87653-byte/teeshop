"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart } from "lucide-react"

interface Product {
  id: number
  name: string
  price: number
  image: string
  sizes: string[]
  colors: string[]
}

interface AddToCartDialogProps {
  product: Product
  onAddToCart: (product: Product, size: string, color: string) => void
}

export function AddToCartDialog({ product, onAddToCart }: AddToCartDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedSize, setSelectedSize] = useState("")
  const [selectedColor, setSelectedColor] = useState("")

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) return

    onAddToCart(product, selectedSize, selectedColor)
    setIsOpen(false)
    setSelectedSize("")
    setSelectedColor("")
  }

  const getColorStyle = (color: string) => {
    return {
      backgroundColor: color.toLowerCase().includes("white")
        ? "#ffffff"
        : color.toLowerCase().includes("black")
          ? "#000000"
          : color.toLowerCase().includes("gray")
            ? "#6b7280"
            : color.toLowerCase().includes("navy")
              ? "#1e3a8a"
              : color.toLowerCase().includes("green")
                ? "#15803d"
                : color.toLowerCase().includes("blue")
                  ? "#3b82f6"
                  : color.toLowerCase().includes("brown")
                    ? "#92400e"
                    : color.toLowerCase().includes("burgundy")
                      ? "#7c2d12"
                      : "#84cc16",
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-primary hover:bg-primary/90">
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add to Cart</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex gap-4">
            <img
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div>
              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-lg font-bold text-primary">${product.price}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Size</label>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Color</label>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedColor === color ? "border-primary" : "border-border"
                    }`}
                    style={getColorStyle(color)}
                    title={color}
                  />
                ))}
              </div>
              {selectedColor && (
                <Badge variant="outline" className="mt-2">
                  {selectedColor}
                </Badge>
              )}
            </div>
          </div>

          <Button onClick={handleAddToCart} disabled={!selectedSize || !selectedColor} className="w-full">
            Add to Cart
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
