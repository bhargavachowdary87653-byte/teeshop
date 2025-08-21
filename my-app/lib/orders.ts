export interface OrderItem {
  id: number
  name: string
  price: number
  image: string
  size: string
  color: string
  quantity: number
}

export interface Order {
  id: string
  items: OrderItem[]
  shippingInfo: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentInfo: {
    cardNumber: string
    expiryDate: string
    cvv: string
    cardholderName: string
  }
  subtotal: number
  shipping: number
  tax: number
  total: number
  status: "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"
  createdAt: string
}

import { apiFetch } from "@/lib/api"

export const orderService = {
  createOrder: async (order: Omit<Order, "id" | "status" | "createdAt">) => {
    const res = await apiFetch<Order>("/orders/", {
      method: "POST",
      body: JSON.stringify({
        items: order.items,
        shippingInfo: order.shippingInfo,
        paymentInfo: order.paymentInfo,
        subtotal: order.subtotal,
        shipping: order.shipping,
        tax: order.tax,
        total: order.total,
      }),
    })
    return res
  },

  getUserOrders: async (): Promise<Order[]> => {
    return apiFetch<Order[]>("/orders/me", {}, true)
  },

  getOrderById: async (orderId: number): Promise<Order> => {
    return apiFetch<Order>(`/orders/${orderId}`, {}, true)
  },
}
