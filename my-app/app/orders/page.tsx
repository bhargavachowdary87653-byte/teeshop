"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Package, Truck, CheckCircle, Clock } from "lucide-react"
import { authService, type User } from "@/lib/auth"
import { orderService } from "@/lib/orders"

export default function OrdersPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const currentUser = authService.getCurrentUser()

    if (!currentUser) {
      router.push("/")
      return
    }

    setUser(currentUser)

    orderService
      .getUserOrders()
      .then((data) => setOrders(data))
      .finally(() => setIsLoading(false))
  }, [router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Clock className="w-4 h-4" />
      case "processing":
        return <Package className="w-4 h-4" />
      case "shipped":
        return <Truck className="w-4 h-4" />
      case "delivered":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "processing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "shipped":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.push("/")} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Shop
          </Button>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your order history</p>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-6 text-center">
                When you place your first order, it will appear here.
              </p>
              <Button onClick={() => router.push("/")}>Start Shopping</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(order.status)}
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-lg font-bold text-primary">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Order Items */}
                  <div className="space-y-3">
                    {order.items.map((item: any, index: number) => (
                      <div key={index} className="flex gap-4 p-3 bg-muted rounded-lg">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium">{item.name}</h4>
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
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-sm text-muted-foreground">Quantity: {item.quantity}</span>
                            <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Order Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Shipping Address</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>
                          {order.shippingInfo.firstName} {order.shippingInfo.lastName}
                        </p>
                        <p>{order.shippingInfo.address}</p>
                        <p>
                          {order.shippingInfo.city}, {order.shippingInfo.state} {order.shippingInfo.zipCode}
                        </p>
                        <p>{order.shippingInfo.country}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Order Summary</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span>${order.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping</span>
                          <span>${order.shipping.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax</span>
                          <span>${order.tax.toFixed(2)}</span>
                        </div>
                        <Separator className="my-2" />
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span className="text-primary">${order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Status Timeline */}
                  <div className="mt-6">
                    <h4 className="font-semibold mb-3">Order Status</h4>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex items-center gap-2 ${order.status === "confirmed" || order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? "text-primary" : "text-muted-foreground"}`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${order.status === "confirmed" || order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                        />
                        <span className="text-sm">Confirmed</span>
                      </div>
                      <div
                        className={`h-px flex-1 mx-2 ${order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                      />
                      <div
                        className={`flex items-center gap-2 ${order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? "text-primary" : "text-muted-foreground"}`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                        />
                        <span className="text-sm">Processing</span>
                      </div>
                      <div
                        className={`h-px flex-1 mx-2 ${order.status === "shipped" || order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                      />
                      <div
                        className={`flex items-center gap-2 ${order.status === "shipped" || order.status === "delivered" ? "text-primary" : "text-muted-foreground"}`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${order.status === "shipped" || order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                        />
                        <span className="text-sm">Shipped</span>
                      </div>
                      <div
                        className={`h-px flex-1 mx-2 ${order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                      />
                      <div
                        className={`flex items-center gap-2 ${order.status === "delivered" ? "text-primary" : "text-muted-foreground"}`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${order.status === "delivered" ? "bg-primary" : "bg-muted-foreground"}`}
                        />
                        <span className="text-sm">Delivered</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => router.push(`/order-confirmation?orderId=${order.id}`)}
                      className="flex-1"
                    >
                      View Details
                    </Button>
                    {order.status === "delivered" && (
                      <Button variant="outline" className="flex-1 bg-transparent">
                        Reorder Items
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
