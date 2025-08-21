"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Mail, Clock, CheckCircle } from "lucide-react"
import { authService, User } from "@/lib/auth"

interface EmailOTPSectionProps {
  onAuthSuccess: (user: User) => void
}

export function EmailOTPSection({ onAuthSuccess }: EmailOTPSectionProps) {
  const [step, setStep] = useState<"email" | "otp" | "name">("email")
  const [email, setEmail] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [name, setName] = useState("")
  const [purpose, setPurpose] = useState<"login" | "signup">("login")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [existingUserInfo, setExistingUserInfo] = useState<{ name: string; email: string } | null>(null)

  const startCountdown = () => {
    setCountdown(60)
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setIsLoading(true)
    setMessage("")

    try {
      // First check if email exists
      const emailCheck = await authService.checkEmail(email)
      
      if (emailCheck.exists) {
        setPurpose("login")
        setExistingUserInfo(emailCheck.user_info || null)
        setMessage(`Welcome back, ${emailCheck.user_info?.name || "User"}!`)
      } else {
        setPurpose("signup")
        setMessage("We'll create a new account for you.")
      }

      // Send OTP
      await authService.sendOTP(email, emailCheck.exists ? "login" : "signup")
      setStep(emailCheck.exists ? "otp" : "name")
      setMessage(emailCheck.exists 
        ? `Verification code sent to ${email}` 
        : "Enter your name and we'll send you a verification code"
      )
      
      if (emailCheck.exists) {
        startCountdown()
      }
    } catch (error: any) {
      setMessage(error.message || "Failed to process email. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsLoading(true)
    try {
      await authService.sendOTP(email, "signup")
      setStep("otp")
      setMessage(`Verification code sent to ${email}`)
      startCountdown()
    } catch (error: any) {
      setMessage(error.message || "Failed to send verification code. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otpCode.trim() || otpCode.length !== 6) {
      setMessage("Please enter a valid 6-digit code")
      return
    }

    setIsLoading(true)
    try {
      const response = await authService.verifyOTP(email, otpCode, purpose, name)
      setMessage("Successfully authenticated!")
      
      // Auto-fill shipping info if available
      if (response.user && existingUserInfo) {
        onAuthSuccess(response.user)
      } else {
        onAuthSuccess(response.user)
      }
    } catch (error: any) {
      setMessage(error.message || "Invalid or expired code. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (countdown > 0) return
    
    setIsLoading(true)
    try {
      await authService.sendOTP(email, purpose)
      setMessage(`New verification code sent to ${email}`)
      startCountdown()
    } catch (error: any) {
      setMessage(error.message || "Failed to resend code. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-6 p-4 border border-border rounded-lg bg-muted/50">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center justify-center gap-2">
          <Mail className="w-5 h-5" />
          Quick Checkout with Email
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {step === "email" && "Enter your email to login or create an account"}
          {step === "name" && "Enter your name to complete registration"}
          {step === "otp" && "Enter the verification code sent to your email"}
        </p>
      </div>

      {step === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <Label htmlFor="auth-email">Email Address</Label>
            <Input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : "Continue"}
          </Button>
        </form>
      )}

      {step === "name" && (
        <form onSubmit={handleNameSubmit} className="space-y-4">
          <div>
            <Label htmlFor="auth-name">Full Name</Label>
            <Input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              disabled={isLoading}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Sending Code..." : "Send Verification Code"}
          </Button>
          <Button 
            type="button" 
            variant="ghost" 
            className="w-full" 
            onClick={() => setStep("email")}
          >
            Back
          </Button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleOTPSubmit} className="space-y-4">
          <div>
            <Label htmlFor="auth-otp">Verification Code</Label>
            <Input
              id="auth-otp"
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit code"
              maxLength={6}
              required
              disabled={isLoading}
              className="text-center text-lg tracking-widest"
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading || otpCode.length !== 6}>
            {isLoading ? "Verifying..." : "Verify Code"}
          </Button>
          <div className="flex justify-between items-center">
            <Button 
              type="button" 
              variant="ghost" 
              size="sm"
              onClick={() => setStep(purpose === "signup" ? "name" : "email")}
            >
              Back
            </Button>
            <Button 
              type="button" 
              variant="ghost" 
              size="sm"
              onClick={handleResendOTP}
              disabled={countdown > 0 || isLoading}
              className="flex items-center gap-1"
            >
              {countdown > 0 ? (
                <>
                  <Clock className="w-4 h-4" />
                  Resend in {countdown}s
                </>
              ) : (
                "Resend Code"
              )}
            </Button>
          </div>
        </form>
      )}

      {message && (
        <div className={`mt-3 p-3 rounded text-sm ${
          message.includes("sent") || message.includes("Success") 
            ? "bg-green-50 text-green-700 border border-green-200" 
            : message.includes("Failed") || message.includes("Invalid")
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-blue-50 text-blue-700 border border-blue-200"
        }`}>
          <div className="flex items-center gap-2">
            {(message.includes("sent") || message.includes("Success")) && <CheckCircle className="w-4 h-4" />}
            {message}
          </div>
        </div>
      )}

      <Separator className="my-4" />
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Or continue as a guest below
        </p>
      </div>
    </div>
  )
}
