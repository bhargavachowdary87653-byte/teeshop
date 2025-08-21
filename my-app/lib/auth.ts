export interface User {
  id: string
  email: string
  name: string
  createdAt: string
  role?: "user" | "admin"
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

// Simulated authentication using localStorage
import { apiFetch } from "@/lib/api"

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    const { access_token } = await apiFetch<{ access_token: string }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
    )
    localStorage.setItem("accessToken", access_token)
    const me = await authService.fetchMe()
    localStorage.setItem("currentUser", JSON.stringify(me))
    return me
  },

  signup: async (email: string, password: string, name: string): Promise<User> => {
    const user = await apiFetch<User>(
      "/auth/signup",
      { method: "POST", body: JSON.stringify({ email, password, name }) },
    )
    // auto-login
    await authService.login(email, password)
    return user
  },

  adminLogin: async (email: string, password: string): Promise<User> => {
    // same login endpoint; backend seeds admin
    return authService.login(email, password)
  },

  sendOTP: async (email: string, purpose: string = "login"): Promise<{ message: string; email: string }> => {
    const response = await apiFetch<{ message: string; email: string }>(
      "/email-auth/send-otp",
      { method: "POST", body: JSON.stringify({ email, purpose }) }
    )
    return response
  },

  verifyOTP: async (email: string, otp_code: string, purpose: string = "login", name?: string): Promise<{ access_token: string; user: User }> => {
    const body: any = { email, otp_code, purpose }
    if (name) body.name = name

    const response = await apiFetch<{ access_token: string; user: User }>(
      "/email-auth/verify-otp",
      { method: "POST", body: JSON.stringify(body) }
    )
    localStorage.setItem("accessToken", response.access_token)
    localStorage.setItem("currentUser", JSON.stringify(response.user))
    return response
  },

  checkEmail: async (email: string): Promise<{ exists: boolean; user_info?: { name: string; email: string } }> => {
    const response = await apiFetch<{ exists: boolean; user_info?: { name: string; email: string } }>(
      `/email-auth/check-email?email=${encodeURIComponent(email)}`,
      {}
    )
    return response
  },

  fetchMe: async (): Promise<User> => {
    const me = await apiFetch<User>("/auth/me", {}, true)
    return me
  },

  logout: () => {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("currentUser")
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem("currentUser")
    return userStr ? JSON.parse(userStr) : null
  },

  isAdmin: (): boolean => {
    const user = authService.getCurrentUser()
    return user?.role === "admin"
  },
}
