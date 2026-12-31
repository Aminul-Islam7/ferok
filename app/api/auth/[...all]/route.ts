import { toNextJsHandler } from "better-auth/next-js"
import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { ensureMongoConnected } from "@/lib/db"

const handler = toNextJsHandler(auth)

export async function GET(request: NextRequest) {
  await ensureMongoConnected()
  return handler.GET(request)
}

export async function POST(request: NextRequest) {
  await ensureMongoConnected()
  return handler.POST(request)
}
