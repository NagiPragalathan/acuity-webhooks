"use client"

import { useState, useEffect } from "react"
import { AuthPage } from "@/components/auth-page"
import { DashboardPage } from "@/components/dashboard-page"

export default function Home() {
  const [credentials, setCredentials] = useState<{
    userId: string
    apiKey: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem("acuity_credentials")
    if (stored) {
      try {
        setCredentials(JSON.parse(stored))
      } catch (err) {
        console.error("Failed to parse stored credentials")
        localStorage.removeItem("acuity_credentials")
      }
    }
    setIsLoading(false)
  }, [])

  const handleAuthenticate = (newCredentials: { userId: string; apiKey: string }) => {
    setCredentials(newCredentials)
    localStorage.setItem("acuity_credentials", JSON.stringify(newCredentials))
  }

  const handleLogout = () => {
    setCredentials(null)
    localStorage.removeItem("acuity_credentials")
  }

  if (isLoading) {
    return null
  }

  if (!credentials) {
    return <AuthPage onAuthenticate={handleAuthenticate} />
  }

  return <DashboardPage credentials={credentials} onLogout={handleLogout} onChangeCredentials={handleAuthenticate} />
}
