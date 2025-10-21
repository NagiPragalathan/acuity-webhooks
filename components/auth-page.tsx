"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AlertCircleIcon, ExternalLinkIcon } from "@/lib/icons"

interface AuthPageProps {
  onAuthenticate: (credentials: { userId: string; apiKey: string }) => void
}

export function AuthPage({ onAuthenticate }: AuthPageProps) {
  const [userId, setUserId] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!userId.trim() || !apiKey.trim()) {
      setError("Please enter both User ID and API Key")
      return
    }

    onAuthenticate({ userId: userId.trim(), apiKey: apiKey.trim() })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Acuity Webhooks</h1>
              <p className="text-slate-400">Manage your webhook integrations</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">User ID</label>
                <Input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Enter your Acuity User ID"
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">API Key</label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Acuity API Key"
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircleIcon />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium">
                Sign In
              </Button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-700">
              <p className="text-xs text-slate-400 mb-4">Need help finding your credentials?</p>
              <a
                href="https://secure.acuityscheduling.com/preferences.php?action=integrationsadd"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
              >
                Go to Acuity Integrations
                <ExternalLinkIcon />
              </a>
              <div className="mt-4 space-y-2 text-xs text-slate-400">
                <p>1. Click the link above to open Acuity Scheduling</p>
                <p>2. Find your User ID and API Key in the integrations section</p>
                <p>3. Copy and paste them above</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
