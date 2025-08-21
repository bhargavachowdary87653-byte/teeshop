import type React from "react"
import type { Metadata } from "next"
import { Inter, Righteous } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

const righteous = Righteous({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-righteous",
})

export const metadata: Metadata = {
  title: "blueorng - Custom T-Shirts",
  description: "Express your unique style with vibrant custom-designed t-shirts from blueorng",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${inter.style.fontFamily};
  --font-sans: ${inter.variable};
  --font-brand: ${righteous.variable};
}
        `}</style>
      </head>
      <body className={`${inter.className} ${righteous.className}`}>{children}</body>
    </html>
  )
}
