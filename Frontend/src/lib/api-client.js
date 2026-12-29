import { API_BASE_URL } from "@/config/env"
import { getAuthToken } from "@/lib/auth-token"

const REQUEST_TIMEOUT_MS = 15_000

export class ApiError extends Error {
    constructor(message, { status = 0, code } = {}) {
        super(message)
        this.name = "ApiError"
        this.status = status
        this.code = code
    }
}

let unauthorizedHandler = null

/** Called when the server rejects the current session's token. */
export const setUnauthorizedHandler = (handler) => {
    unauthorizedHandler = handler
}

const request = async (path, { method = "GET", body, auth = true } = {}) => {
    const token = auth ? getAuthToken() : null
    const headers = {}
    if (body !== undefined) headers["Content-Type"] = "application/json"
    if (token) headers.Authorization = `Bearer ${token}`

    let response
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        })
    } catch {
        throw new ApiError("Unable to reach the server. Please try again.")
    }

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        // Ignore late responses that belong to a previous session.
        if (response.status === 401 && token && token === getAuthToken()) {
            unauthorizedHandler?.()
        }
        // The backend returns RFC 7807 problem+json: the message is in `detail`.
        throw new ApiError(
            data?.detail || "Something went wrong. Please try again.",
            { status: response.status, code: data?.code }
        )
    }

    return data
}

/** The single entry point for backend calls. `path` is relative to API_BASE_URL. */
export const apiClient = {
    get: (path, options) => request(path, options),
    post: (path, body, options) =>
        request(path, { ...options, method: "POST", body }),
    put: (path, body, options) =>
        request(path, { ...options, method: "PUT", body }),
    patch: (path, body, options) =>
        request(path, { ...options, method: "PATCH", body }),
    delete: (path, options) => request(path, { ...options, method: "DELETE" }),
}
