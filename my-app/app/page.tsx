"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Menu, Heart } from "lucide-react"
import { AuthDialog } from "@/components/auth-dialog"
import { UserMenu } from "@/components/user-menu"
import { AddToCartDialog } from "@/components/add-to-cart-dialog"
import { CartDrawer } from "@/components/cart-drawer"
import { authService, type User } from "@/lib/auth"
import { cartService, type Cart } from "@/lib/cart"
import { productsService, type Product } from "@/lib/products"
import { getImageUrl } from "@/lib/utils"

 

export default function HomePage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [user, setUser] = useState<User | null>(null)
  const [cart, setCart] = useState<Cart>({ items: [], total: 0, itemCount: 0 })
  const [products, setProducts] = useState<Product[]>([])

  const categories = ["All", "Signature", "Artistic", "Minimal", "Urban", "Vintage"]

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
    }

    setCart(cartService.getCart())
    productsService
      .getAll()
      .then(setProducts)
      .catch(() => setProducts([]))
  }, [])

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleAddToCart = (product: any, size: string, color: string) => {
    const updatedCart = cartService.addItem(product, size, color)
    setCart(updatedCart)
  }

  const handleUpdateQuantity = (itemId: number, size: string, color: string, quantity: number) => {
    const updatedCart = cartService.updateQuantity(itemId, size, color, quantity)
    setCart(updatedCart)
  }

  const handleRemoveItem = (itemId: number, size: string, color: string) => {
    const updatedCart = cartService.removeItem(itemId, size, color)
    setCart(updatedCart)
  }

  const handleCheckout = () => {
    if (cart.items.length === 0) return
    router.push("/checkout")
  }

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser)
  }

  const handleLogout = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img
                  src="/brand-logo.svg"
                  alt="blueorng logo"
                  className="w-12 h-12 object-contain hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="text-3xl font-brand tracking-wide hover:scale-105 transition-transform duration-300">
                <span className="text-primary drop-shadow-sm">blue</span>
                <span className="text-secondary drop-shadow-sm">orng</span>
              </span>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search custom t-shirts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Navigation Icons */}
            <div className="flex items-center space-x-4">
              {user ? (
                <UserMenu user={user} onLogout={handleLogout} />
              ) : (
                <AuthDialog onAuthSuccess={handleAuthSuccess} />
              )}
              <Button variant="ghost" size="icon">
                <Heart className="w-5 h-5" />
              </Button>
              <CartDrawer
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onCheckout={handleCheckout}
              />
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/10 via-accent/5 to-secondary/10 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-6">
            <img src="/brand-logo.svg" alt="blueorng logo" className="w-20 h-20 object-contain animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-7xl font-brand mb-6 tracking-wide">
            <span className="text-primary drop-shadow-lg">blue</span>
            <span className="text-secondary drop-shadow-lg">orng</span>
            <span className="text-foreground block mt-2 font-bold">Custom Tees</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Where the calm of blue meets the energy of orange. We craft wearable art that tells your story, blending
            tranquil creativity with vibrant passion. Every thread is a brushstroke, every design a masterpiece waiting
            to become part of your journey.
          </p>
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg px-8 py-3">
            Explore Collection
          </Button>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="group hover:shadow-xl hover:-translate-y-2 transition-all duration-500 cursor-pointer border-0 shadow-md hover:shadow-primary/20"
              >
                <CardContent className="p-0">
                  <div className="relative overflow-hidden rounded-t-lg">
                    <div className="relative overflow-hidden">
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-all duration-700 ease-out group-hover:brightness-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute inset-0 border-2 border-primary/0 group-hover:border-primary/30 transition-all duration-500 rounded-t-lg" />
                    </div>
                    {product.featured && (
                      <Badge className="absolute top-2 left-2 bg-secondary text-secondary-foreground group-hover:scale-110 transition-transform duration-300">
                        Featured
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 bg-background/80 hover:bg-background group-hover:scale-110 transition-all duration-300 hover:text-primary"
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="p-4 group-hover:bg-gradient-to-b group-hover:from-background group-hover:to-primary/5 transition-all duration-500">
                    <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                      {product.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">{product.category}</p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-lg font-bold text-primary group-hover:scale-105 transition-transform duration-300">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <div className="flex gap-1">
                        {product.colors.slice(0, 3).map((color, index) => (
                          <div
                            key={index}
                            className="w-4 h-4 rounded-full border border-border group-hover:scale-125 group-hover:shadow-lg transition-all duration-300"
                            style={{
                              backgroundColor:
                                color.toLowerCase().includes("white") || color.toLowerCase().includes("cream")
                                  ? "#ffffff"
                                  : color.toLowerCase().includes("black")
                                    ? "#000000"
                                    : color.toLowerCase().includes("gray")
                                      ? "#6b7280"
                                      : color.toLowerCase().includes("navy")
                                        ? "#1e3a8a"
                                        : color.toLowerCase().includes("blue")
                                          ? "#3b82f6"
                                          : color.toLowerCase().includes("orange") ||
                                              color.toLowerCase().includes("rust")
                                            ? "#f97316"
                                            : "#84cc16",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-1 mb-3">
                      {product.sizes.map((size) => (
                        <Badge
                          key={size}
                          variant="outline"
                          className="text-xs group-hover:border-primary/50 transition-colors duration-300"
                        >
                          {size}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <AddToCartDialog product={product} onAddToCart={handleAddToCart} />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img src="/brand-logo.svg" alt="blueorng logo" className="w-10 h-10 object-contain" />
                <span className="text-2xl font-brand tracking-wide">
                  <span className="text-primary">blue</span>
                  <span className="text-secondary">orng</span>
                </span>
              </div>
              <p className="text-muted-foreground">
                Custom-designed t-shirts where creativity meets comfort. Express your unique style.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Shop</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary">
                    All Designs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    New Releases
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Best Sellers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Custom Orders
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Size Guide
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Returns
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Care Instructions
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Company</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary">
                    About blueorng
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 blueorng. All rights reserved. Designed with creativity and passion.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
