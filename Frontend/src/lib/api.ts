// Backend base URL. In development the Vite proxy forwards "/api" to Flask;
// for production builds set VITE_API_URL to the deployed backend's URL.
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "")

const REQUEST_TIMEOUT_MS = 120_000

export type Prediction = {
    class: string
    species: string
    disease: string
    healthy: boolean
    confidence: number
    descriptions: Record<string, string>
    treatments: Record<string, string>
}

export type PredictErrorReason =
    // Returned by the backend with HTTP 422
    | "invalid"
    | "uncertain"
    | "unknown"
    | "unreadable"
    // Upload rejected (wrong type, too large, ...)
    | "rejected"
    // Server or connection problems
    | "server"
    | "network"
    | "timeout"

export class PredictError extends Error {
    reason: PredictErrorReason

    constructor(reason: PredictErrorReason, message: string) {
        super(message)
        this.reason = reason
    }
}

const BACKEND_REASONS: PredictErrorReason[] = [
    "invalid",
    "uncertain",
    "unknown",
    "unreadable",
]

export async function predictDisease(
    file: File,
    signal?: AbortSignal
): Promise<Prediction> {
    const body = new FormData()
    body.append("image", file)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort("timeout"), REQUEST_TIMEOUT_MS)
    signal?.addEventListener("abort", () => controller.abort(signal.reason))

    let response: Response
    try {
        response = await fetch(`${API_URL}/disease/predict`, {
            method: "POST",
            body,
            signal: controller.signal,
        })
    } catch (error) {
        if (controller.signal.reason === "timeout")
            throw new PredictError(
                "timeout",
                "The server took too long to respond."
            )
        if (signal?.aborted) throw error
        throw new PredictError("network", "Couldn't reach the AgroGuard server.")
    } finally {
        clearTimeout(timeout)
    }

    let payload: {
        status?: boolean
        reason?: string
        message?: string
        data?: Prediction
    } = {}
    try {
        payload = await response.json()
    } catch {
        // Non-JSON response (e.g. a proxy error page)
    }

    if (response.ok && payload.status && payload.data) return payload.data

    const message = payload.message ?? "Something went wrong. Please try again."
    if (response.status === 422) {
        const reason = BACKEND_REASONS.find((r) => r === payload.reason)
        throw new PredictError(reason ?? "uncertain", message)
    }
    if (response.status >= 400 && response.status < 500)
        throw new PredictError("rejected", message)
    throw new PredictError(
        "server",
        "The server had a problem analyzing this image."
    )
}
