"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AlertCircleIcon, XIcon } from "@/lib/icons"

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  currentCredentials: { userId: string; apiKey: string }
  onChangeCredentials: (credentials: { userId: string; apiKey: string }) => void
}

export function SettingsModal({ open, onClose, currentCredentials, onChangeCredentials }: SettingsModalProps) {
  const [userId, setUserId] = useState(currentCredentials.userId)
  const [apiKey, setApiKey] = useState(currentCredentials.apiKey)
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!userId.trim() || !apiKey.trim()) {
      setError("Please enter both User ID and API Key")
      return
    }

    onChangeCredentials({ userId: userId.trim(), apiKey: apiKey.trim() })
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Change Credentials</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 transition-colors"
              aria-label="Close"
            >
              <XIcon />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium">
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}
