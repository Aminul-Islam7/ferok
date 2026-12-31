export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = "ApiError"
  }
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  return raw.replace(/\/+$/, "")
}

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ApiEnvelope<T> = {
  success: boolean
  message: string
  data: T
  meta?: PaginationMeta
}

const friendlyFallback = (status: number): string => {
  if (status === 401) return "Please sign in to continue."
  if (status === 403) return "You do not have permission to perform this action."
  if (status === 404) return "We could not find what you were looking for."
  if (status >= 500) return "Something went wrong on our end. Please try again."
  return "Request could not be completed. Please try again."
}

type RequestOptions = Omit<RequestInit, "body"> & {
  token?: string | null
  body?: unknown
}

export async function apiRequestFull<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const { token, body, headers, ...rest } = options
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`

  const requestHeaders = new Headers(headers)
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json")
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: rest.cache ?? "no-store",
    })
  } catch {
    throw new ApiError(0, "Unable to reach the server. Check your connection and try again.")
  }

  let payload: Partial<ApiEnvelope<T>> | null = null
  try {
    payload = (await response.json()) as Partial<ApiEnvelope<T>>
  } catch {
    payload = null
  }

  if (!response.ok || !payload?.success) {
    const serverMessage =
      typeof payload?.message === "string" && payload.message.trim()
        ? payload.message
        : friendlyFallback(response.status)
    throw new ApiError(response.status, serverMessage)
  }

  return {
    success: true,
    message: payload.message || "",
    data: payload.data as T,
    meta: payload.meta,
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const envelope = await apiRequestFull<T>(path, options)
  return envelope.data
}

export async function uploadImageToServer(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })
  const payload = (await response.json().catch(() => null)) as {
    url?: string
    message?: string
  } | null

  if (!response.ok || !payload?.url) {
    throw new ApiError(
      response.status,
      payload?.message || "Image upload failed. Please try another file.",
    )
  }
  return payload.url
}
