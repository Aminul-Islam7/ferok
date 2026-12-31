import { NextRequest, NextResponse } from "next/server"

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
const MAX_BYTES = 5 * 1024 * 1024

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.IMGBB_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { message: "Image upload service is temporarily unavailable." },
        { status: 503 },
      )
    }

    const formData = await request.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "Please select an image file." }, { status: 400 })
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { message: "Only JPG, PNG, and WebP images are supported." },
        { status: 400 },
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { message: "Image must be smaller than 5 MB." },
        { status: 400 },
      )
    }

    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString("base64")

    const body = new FormData()
    body.append("image", base64)

    const upstream = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body,
    })

    const data = (await upstream.json().catch(() => null)) as {
      success?: boolean
      data?: { url?: string; display_url?: string }
    } | null

    const uploadedUrl = data?.data?.display_url || data?.data?.url
    if (!upstream.ok || !data?.success || !uploadedUrl) {
      return NextResponse.json(
        { message: "Upload failed. Please try again." },
        { status: 502 },
      )
    }

    return NextResponse.json({ url: uploadedUrl })
  } catch (err) {
    console.error("[ferok] image upload failed:", err)
    return NextResponse.json(
      { message: "Could not upload image. Please try again." },
      { status: 500 },
    )
  }
}
