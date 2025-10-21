"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { WebhookList } from "./webhook-list"
import { AddWebhookModal } from "./add-webhook-modal"
import { DeleteWebhookModal } from "./delete-webhook-modal"
import { SettingsModal } from "./settings-modal"
import { AlertCircleIcon, LogOutIcon, PlusIcon, SettingsIcon } from "@/lib/icons"

interface Credentials {
  userId: string
  apiKey: string
}

interface Webhook {
  id: string
  url: string
  events: string[]
}

interface DashboardPageProps {
  credentials: Credentials
  onLogout: () => void
  onChangeCredentials: (credentials: Credentials) => void
}

export function DashboardPage({ credentials, onLogout, onChangeCredentials }: DashboardPageProps) {
  const [webhooks, setWebhooks] = useState<Webhook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState<{
    show: boolean
    url?: string
    event?: string
  }>({ show: false })

  useEffect(() => {
    fetchWebhooks()
  }, [])

  const fetchWebhooks = async () => {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/webhooks", {
        method: "GET",
        headers: {
          "X-User-ID": credentials.userId,
          "X-API-Key": credentials.apiKey,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch webhooks")
      }

      const data = await response.json()
      setWebhooks(data.webhooks || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleAddWebhook = async (url: string, events: string[]) => {
    try {
      const response = await fetch("/api/webhooks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": credentials.userId,
          "X-API-Key": credentials.apiKey,
        },
        body: JSON.stringify({ url, events }),
      })

      if (!response.ok) {
        throw new Error("Failed to add webhook")
      }

      setShowAddModal(false)
      await fetchWebhooks()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add webhook")
    }
  }

  const handleDeleteWebhook = async (url: string, event: string) => {
    try {
      const response = await fetch("/api/webhooks", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": credentials.userId,
          "X-API-Key": credentials.apiKey,
        },
        body: JSON.stringify({ url, event }),
      })

      if (!response.ok) {
        throw new Error("Failed to delete webhook")
      }

      setDeleteModal({ show: false })
      await fetchWebhooks()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete webhook")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Webhooks</h1>
            <p className="text-slate-400">Manage your Acuity Scheduling webhooks</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowSettingsModal(true)}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
            >
              <SettingsIcon />
              <span className="ml-2">Settings</span>
            </Button>
            <Button
              onClick={onLogout}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
            >
              <LogOutIcon />
              <span className="ml-2">Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <AlertCircleIcon />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Add Webhook Button */}
        <div className="mb-6">
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
          >
            <PlusIcon />
            <span className="ml-2">Add Webhook</span>
          </Button>
        </div>

        {/* Webhooks List */}
        {loading ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur p-8 flex items-center justify-center">
            <Spinner className="w-6 h-6" />
          </Card>
        ) : webhooks.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur p-8 text-center">
            <p className="text-slate-400">No webhooks configured yet</p>
            <p className="text-slate-500 text-sm mt-2">Click "Add Webhook" to create your first webhook</p>
          </Card>
        ) : (
          <WebhookList webhooks={webhooks} onDelete={(url, event) => setDeleteModal({ show: true, url, event })} />
        )}
      </div>

      {/* Modals */}
      <AddWebhookModal open={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAddWebhook} />

      <DeleteWebhookModal
        open={deleteModal.show}
        url={deleteModal.url}
        event={deleteModal.event}
        onConfirm={() => {
          if (deleteModal.url && deleteModal.event) {
            handleDeleteWebhook(deleteModal.url, deleteModal.event)
          }
        }}
        onCancel={() => setDeleteModal({ show: false })}
      />

      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        currentCredentials={credentials}
        onChangeCredentials={onChangeCredentials}
      />
    </div>
  )
}
