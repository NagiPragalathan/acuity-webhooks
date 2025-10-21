"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertTriangleIcon, XIcon } from "@/lib/icons"

interface DeleteWebhookModalProps {
  open: boolean
  url?: string
  event?: string
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteWebhookModal({ open, url, event, onConfirm, onCancel }: DeleteWebhookModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="border-slate-700 bg-slate-800 w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <AlertTriangleIcon />
              <h2 className="text-xl font-bold text-white">Delete Webhook</h2>
            </div>
            <button onClick={onCancel} className="text-slate-400 hover:text-slate-300 transition-colors">
              <XIcon />
            </button>
          </div>

          <div className="mb-6 space-y-3">
            <p className="text-slate-300">Are you sure you want to delete this webhook event?</p>
            <div className="p-3 bg-slate-700/30 rounded-lg border border-slate-700/50 space-y-2">
              <p className="text-xs text-slate-400">URL</p>
              <p className="text-sm text-slate-200 font-mono break-all">{url}</p>
              <p className="text-xs text-slate-400 mt-3">Event</p>
              <p className="text-sm text-slate-200 font-mono">{event}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
            >
              Cancel
            </Button>
            <Button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium">
              Delete
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
