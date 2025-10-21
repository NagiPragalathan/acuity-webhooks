"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { XIcon, CheckIcon } from "@/lib/icons"

const AVAILABLE_EVENTS = [
  "appointment.scheduled",
  "appointment.rescheduled",
  "appointment.canceled",
  "appointment.changed",
  "order.completed",
]

interface AddWebhookModalProps {
  open: boolean
  onClose: () => void
  onAdd: (url: string, events: string[]) => void
}

export function AddWebhookModal({ open, onClose, onAdd }: AddWebhookModalProps) {
  const [url, setUrl] = useState("")
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  const [error, setError] = useState("")

  const handleSubmit = () => {
    setError("")

    if (!url.trim()) {
      setError("Please enter a webhook URL")
      return
    }

    if (selectedEvents.length === 0) {
      setError("Please select at least one event")
      return
    }

    try {
      new URL(url)
    } catch {
      setError("Please enter a valid URL")
      return
    }

    onAdd(url.trim(), selectedEvents)
    setUrl("")
    setSelectedEvents([])
  }

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) => (prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]))
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="border-slate-700 bg-slate-800 w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Add Webhook</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-300 transition-colors">
              <XIcon />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Webhook URL</label>
              <Input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/webhook"
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-3">Select Events</label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {AVAILABLE_EVENTS.map((event) => (
                  <label
                    key={event}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-700/30 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event)}
                      onChange={() => toggleEvent(event)}
                      className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-600 cursor-pointer"
                    />
                    <span className="text-sm text-slate-300 font-mono">{event}</span>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
              >
                Cancel
              </Button>
              <Button onClick={handleSubmit} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium">
                <CheckIcon />
                <span className="ml-2">Add Webhook</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
