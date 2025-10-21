import { type NextRequest, NextResponse } from "next/server"

// Helper function to make Acuity API calls
async function callAcuityAPI(method: string, endpoint: string, userId: string, apiKey: string, body?: unknown) {
  const auth = Buffer.from(`${userId}:${apiKey}`).toString("base64")

  const options: RequestInit = {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`https://acuityscheduling.com/api/v1${endpoint}`, options)

  if (!response.ok) {
    throw new Error(`Acuity API error: ${response.statusText}`)
  }

  const contentLength = response.headers.get("content-length")
  if (contentLength === "0" || !response.body) {
    return null
  }

  const text = await response.text()
  if (!text) {
    return null
  }

  return JSON.parse(text)
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get("X-User-ID")
    const apiKey = request.headers.get("X-API-Key")

    if (!userId || !apiKey) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 401 })
    }

    // Fetch webhooks from Acuity
    const data = await callAcuityAPI("GET", "/webhooks", userId, apiKey)

    // Transform and group webhooks by URL
    const webhooks = Array.isArray(data)
      ? data.map((webhook: any) => ({
          id: webhook.id,
          url: webhook.target,
          events: [webhook.event],
        }))
      : []

    return NextResponse.json({ webhooks })
  } catch (error) {
    console.error("Webhook fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch webhooks" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get("X-User-ID")
    const apiKey = request.headers.get("X-API-Key")

    if (!userId || !apiKey) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 401 })
    }

    const { url, events } = await request.json()

    if (!url || !events || events.length === 0) {
      return NextResponse.json({ error: "Missing url or events" }, { status: 400 })
    }

    // Create webhooks for each event
    const results = []
    for (const event of events) {
      const result = await callAcuityAPI("POST", "/webhooks", userId, apiKey, {
        event,
        target: url,
      })
      results.push(result)
    }

    return NextResponse.json({ webhooks: results })
  } catch (error) {
    console.error("Webhook creation error:", error)
    return NextResponse.json({ error: "Failed to create webhook" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get("X-User-ID")
    const apiKey = request.headers.get("X-API-Key")

    if (!userId || !apiKey) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 401 })
    }

    let url: string | undefined
    let event: string | undefined

    try {
      const body = await request.json()
      url = body.url
      event = body.event
    } catch (parseError) {
      console.error("[v0] JSON parse error:", parseError)
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
    }

    if (!url || !event) {
      return NextResponse.json({ error: "Missing url or event" }, { status: 400 })
    }

    // Fetch all webhooks to find the one to delete
    const webhooks = await callAcuityAPI("GET", "/webhooks", userId, apiKey)

    // Find webhook matching both URL and event
    const webhookToDelete = Array.isArray(webhooks)
      ? webhooks.find((w: any) => w.target === url && w.event === event)
      : null

    if (!webhookToDelete) {
      return NextResponse.json({ error: "Webhook not found" }, { status: 404 })
    }

    // Delete the webhook
    await callAcuityAPI("DELETE", `/webhooks/${webhookToDelete.id}`, userId, apiKey)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Webhook deletion error:", error)
    console.error("[v0] Error details:", error instanceof Error ? error.message : String(error))
    return NextResponse.json({ error: "Failed to delete webhook" }, { status: 500 })
  }
}
