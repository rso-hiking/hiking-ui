// Shared helper for calling our backend services. All of them answer errors with the same JSON
// shape, {code, message} (ErrorResponse in their /docs), so we turn those into one error type
// here. Later (Phase 3) this is also the one place that adds the login token to every call.

/** An HTTP error from one of our services. `code` is the API's stable error code
 * (e.g. TRAIL_NOT_FOUND), or null if the answer wasn't our JSON error shape. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string | null

  constructor(status: number, code: string | null, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

/** GET a URL and return its JSON body. Throws ApiError if the answer is an HTTP error. */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  // fetch() only throws on network errors; an HTTP error (404, 500, ...) must be checked by hand.
  if (!response.ok) throw await toApiError(response)
  return (await response.json()) as T
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = await response.json()
    if (typeof body?.code === 'string' && typeof body?.message === 'string') {
      return new ApiError(response.status, body.code, body.message)
    }
  } catch {
    // Not JSON, e.g. a proxy's error page when the service is down: use a generic message.
  }
  return new ApiError(response.status, null, `HTTP ${response.status} from ${response.url}`)
}
