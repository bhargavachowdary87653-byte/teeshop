"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Plus, Minus, Trash2 } from "lucide-react"
import type { Cart } from "@/lib/cart"

interface CartDrawerProps {
  cart: Cart
  onUpdateQuantity: (itemId: number, size: string, color: string, quantity: number) => void
  onRemoveItem: (itemId: number, size: string, color: string) => void
  onCheckout: () => void
}

export function CartDrawer({ cart, onUpdateQuantity, onRemoveItem, onCheckout }: CartDrawerProps) {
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
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <ShoppingCart className="w-5 h-5" />
          {cart.itemCount > 0 && (
            <Badge className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center p-0 text-xs">
              {cart.itemCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Shopping Cart ({cart.itemCount} items)</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {cart.items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Your cart is empty</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto py-4">
                <div className="space-y-4">
                  {cart.items.map((item, index) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color}-${index}`}
                      className="flex gap-4 p-4 border border-border rounded-lg"
                    >
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{item.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {item.size}
                          </Badge>
                          <div
                            className="w-4 h-4 rounded-full border border-border"
                            style={getColorStyle(item.color)}
                            title={item.color}
                          />
                        </div>
                        <p className="text-sm font-bold text-primary mt-1">${item.price}</p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-6 h-6 bg-transparent"
                              onClick={() => onUpdateQuantity(item.id, item.size, item.color, item.quantity - 1)}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-6 h-6 bg-transparent"
                              onClick={() => onUpdateQuantity(item.id, item.size, item.color, item.quantity + 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-6 h-6 text-destructive hover:text-destructive"
                            onClick={() => onRemoveItem(item.id, item.size, item.color)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total:</span>
                  <span className="text-lg font-bold text-primary">${cart.total.toFixed(2)}</span>
                </div>
                <Button onClick={onCheckout} className="w-full" size="lg">
                  Proceed to Checkout
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
