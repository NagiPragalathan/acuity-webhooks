"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { TrashIcon, GlobeIcon, ChevronDownIcon } from "@/lib/icons"

interface Webhook {
  id: string
  url: string
  events: string[]
}

interface WebhookListProps {
  webhooks: Webhook[]
  onDelete: (url: string, event: string) => void
}

export function WebhookList({ webhooks, onDelete }: WebhookListProps) {
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(new Set())
  const [expandedUrls, setExpandedUrls] = useState<Set<string>>(new Set())

  const getBaseUrl = (url: string) => {
    try {
      const urlObj = new URL(url)
      return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`
    } catch {
      return url
    }
  }

  const getDomain = (url: string) => {
    try {
      const urlObj = new URL(url)
      return urlObj.host
    } catch {
      return "Unknown"
    }
  }

  const groupedByDomain = webhooks.reduce(
    (domainAcc, webhook) => {
      const domain = getDomain(webhook.url)
      const baseUrl = getBaseUrl(webhook.url)

      if (!domainAcc[domain]) {
        domainAcc[domain] = {}
      }

      if (!domainAcc[domain][baseUrl]) {
        domainAcc[domain][baseUrl] = {
          url: webhook.url,
          events: [],
        }
      }

      domainAcc[domain][baseUrl].events.push(...webhook.events)
      return domainAcc
    },
    {} as Record<string, Record<string, { url: string; events: string[] }>>,
  )

  const toggleDomain = (domain: string) => {
    const newExpanded = new Set(expandedDomains)
    if (newExpanded.has(domain)) {
      newExpanded.delete(domain)
    } else {
      newExpanded.add(domain)
    }
    setExpandedDomains(newExpanded)
  }

  const toggleUrl = (baseUrl: string) => {
    const newExpanded = new Set(expandedUrls)
    if (newExpanded.has(baseUrl)) {
      newExpanded.delete(baseUrl)
    } else {
      newExpanded.add(baseUrl)
    }
    setExpandedUrls(newExpanded)
  }

  return (
    <div className="space-y-4">
      {Object.entries(groupedByDomain).map(([domain, urlGroups]) => (
        <div key={domain} className="space-y-2">
          {/* Domain Header */}
          <button
            onClick={() => toggleDomain(domain)}
            className="w-full flex items-center gap-2 px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors text-left"
          >
            <span
              className={`text-slate-400 transition-transform inline-block ${
                expandedDomains.has(domain) ? "rotate-0" : "-rotate-90"
              }`}
            >
              <ChevronDownIcon />
            </span>
            <GlobeIcon />
            <span className="font-semibold text-white">{domain}</span>
            <span className="ml-auto text-sm text-slate-400">
              {Object.keys(urlGroups).length} endpoint{Object.keys(urlGroups).length !== 1 ? "s" : ""}
            </span>
          </button>

          {/* URL Groups (shown when domain is expanded) */}
          {expandedDomains.has(domain) && (
            <div className="ml-4 space-y-2">
              {Object.entries(urlGroups).map(([baseUrl, group]) => (
                <div key={baseUrl} className="space-y-2">
                  {/* Base URL Header */}
                  <button
                    onClick={() => toggleUrl(baseUrl)}
                    className="w-full flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg hover:bg-slate-700/50 transition-colors text-left"
                  >
                    <span
                      className={`text-slate-400 transition-transform inline-block ${
                        expandedUrls.has(baseUrl) ? "rotate-0" : "-rotate-90"
                      }`}
                    >
                      <ChevronDownIcon />
                    </span>
                    <span className="text-sm text-slate-300 font-mono break-all">{baseUrl}</span>
                    <span className="ml-auto text-xs text-slate-500">
                      {group.events.length} event{group.events.length !== 1 ? "s" : ""}
                    </span>
                  </button>

                  {/* Events (shown when URL is expanded) */}
                  {expandedUrls.has(baseUrl) && (
                    <Card className="ml-4 border-slate-700 bg-slate-800/30 backdrop-blur overflow-hidden">
                      <div className="p-4 space-y-2">
                        {group.events.map((event) => (
                          <div
                            key={event}
                            className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-slate-700/50"
                          >
                            <span className="text-sm text-slate-300 font-mono">{event}</span>
                            <Button
                              onClick={() => onDelete(group.url, event)}
                              variant="ghost"
                              size="sm"
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <TrashIcon />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
