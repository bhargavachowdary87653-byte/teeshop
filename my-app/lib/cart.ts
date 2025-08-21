export interface CartItem {
  id: number
  name: string
  price: number
  image: string
  size: string
  color: string
  quantity: number
}

export interface Cart {
  items: CartItem[]
  total: number
  itemCount: number
}

// Cart management service using localStorage
export const cartService = {
  getCart: (): Cart => {
    if (typeof window === "undefined") return { items: [], total: 0, itemCount: 0 }

    const cartStr = localStorage.getItem("cart")
    if (!cartStr) return { items: [], total: 0, itemCount: 0 }

    const items: CartItem[] = JSON.parse(cartStr)
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

    return { items, total, itemCount }
  },

  addItem: (product: any, size: string, color: string): Cart => {
    const cart = cartService.getCart()
    const existingItemIndex = cart.items.findIndex(
      (item) => item.id === product.id && item.size === size && item.color === color,
    )

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += 1
    } else {
      cart.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size,
        color,
        quantity: 1,
      })
    }

    localStorage.setItem("cart", JSON.stringify(cart.items))
    return cartService.getCart()
  },

  updateQuantity: (itemId: number, size: string, color: string, quantity: number): Cart => {
    const cart = cartService.getCart()
    const itemIndex = cart.items.findIndex((item) => item.id === itemId && item.size === size && item.color === color)

    if (itemIndex >= 0) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1)
      } else {
        cart.items[itemIndex].quantity = quantity
      }
    }

    localStorage.setItem("cart", JSON.stringify(cart.items))
    return cartService.getCart()
  },

  removeItem: (itemId: number, size: string, color: string): Cart => {
    const cart = cartService.getCart()
    cart.items = cart.items.filter((item) => !(item.id === itemId && item.size === size && item.color === color))

    localStorage.setItem("cart", JSON.stringify(cart.items))
    return cartService.getCart()
  },

  clearCart: (): Cart => {
    localStorage.removeItem("cart")
    return { items: [], total: 0, itemCount: 0 }
  },
}
