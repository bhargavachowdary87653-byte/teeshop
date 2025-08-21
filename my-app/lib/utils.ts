import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getImageUrl(image?: string): string {
  if (!image) return "/placeholder.svg"
  if (image.startsWith("/uploads/")) {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
    return `${base}${image}`
  }
  return image
}
