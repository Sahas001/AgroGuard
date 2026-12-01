import { ReactNode, useEffect, useState } from "react"
import { Prediction, PredictError } from "../lib/api"

export type AnalysisState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "error"; error: PredictError }
    | { status: "done"; result: Prediction }

type Props = {
    state: AnalysisState
    onRetry: () => void
    onChooseAnother: () => void
}

// Free hosting sleeps when idle, so the first request can take a while.
const SLOW_AFTER_MS = 6000

const DESCRIPTION_LABELS: Record<string, string> = {
    symptoms: "Symptoms",
    conditions: "Favourable conditions",
    pathogen: "Cause",
}

export default function ResultPanel({ state, onRetry, onChooseAnother }: Props) {
    if (state.status === "idle") return <IdleHint />
    if (state.status === "loading") return <Loading />
    if (state.status === "error")
        return (
            <ErrorView
                error={state.error}
                onRetry={onRetry}
                onChooseAnother={onChooseAnother}
            />
        )
    return <ResultView result={state.result} onChooseAnother={onChooseAnother} />
}

function IdleHint() {
    return (
        <div className="flex h-full flex-col justify-center gap-4 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-ink">Tips for an accurate result</h2>
            <ul className="space-y-3 text-muted">
                <Tip>Photograph a single leaf, close up, filling most of the frame.</Tip>
                <Tip>Use daylight or even lighting, without strong shadows or glare.</Tip>
                <Tip>Make sure the spots or discoloration are in focus.</Tip>
                <Tip>Works for corn, potato, rice and wheat leaves.</Tip>
            </ul>
        </div>
    )
}

function Tip({ children }: { children: ReactNode }) {
    return (
        <li className="flex gap-3">
            <span aria-hidden="true" className="mt-1.5 h-2 w-2 flex-none rounded-full bg-brand" />
            <span>{children}</span>
        </li>
    )
}

function Loading() {
    const [slow, setSlow] = useState(false)
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div
            className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center"
            role="status"
            aria-live="polite"
        >
            <span className="spinner" aria-hidden="true" />
            <p className="text-lg font-semibold text-ink">Analyzing your leaf…</p>
            {slow && (
                <p className="max-w-sm text-sm text-muted">
                    The server is waking up. It sleeps when nobody has used it for a
                    while, so the first analysis can take up to a minute.
                </p>
            )}
        </div>
    )
}

const ERROR_TITLES: Record<PredictError["reason"], string> = {
    invalid: "That doesn't look like a crop leaf",
    uncertain: "We couldn't identify this one",
    unknown: "Not in our database yet",
    unreadable: "We couldn't read that image",
    rejected: "This file can't be analyzed",
    server: "Something went wrong on our side",
    network: "Couldn't reach the server",
    timeout: "The server took too long",
}

function ErrorView({
    error,
    onRetry,
    onChooseAnother,
}: {
    error: PredictError
    onRetry: () => void
    onChooseAnother: () => void
}) {
    const canRetry = ["server", "network", "timeout"].includes(error.reason)
    const showTips = ["invalid", "uncertain", "unknown"].includes(error.reason)

    return (
        <div className="flex h-full flex-col justify-center gap-4 p-6 sm:p-8" role="alert">
            <div className="flex items-center gap-3">
                <span className="badge badge-warn">Not analyzed</span>
            </div>
            <h2 className="text-2xl font-bold text-ink">{ERROR_TITLES[error.reason]}</h2>
            <p className="text-muted">{error.message}</p>
            {showTips && (
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                    <li>Take a close-up of one leaf so it fills most of the photo.</li>
                    <li>Use good, even light and keep the leaf in focus.</li>
                    <li>Only corn, potato, rice and wheat leaves are supported.</li>
                </ul>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
                {canRetry && (
                    <button type="button" className="button-primary" onClick={onRetry}>
                        Try again
                    </button>
                )}
                <button
                    type="button"
                    className={canRetry ? "button-secondary" : "button-primary"}
                    onClick={onChooseAnother}
                >
                    Choose another photo
                </button>
            </div>
        </div>
    )
}

function ResultView({
    result,
    onChooseAnother,
}: {
    result: Prediction
    onChooseAnother: () => void
}) {
    const percent = Math.round(result.confidence * 100)
    const lowConfidence = result.confidence < 0.7
    const isPest = result.class === "Rice___Hispa"

    return (
        <div className="flex flex-col gap-6 p-6 sm:p-8" aria-live="polite">
            <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-neutral capitalize">{result.species}</span>
                    {result.healthy ? (
                        <span className="badge badge-ok">Healthy</span>
                    ) : (
                        <span className="badge badge-alert">
                            {isPest ? "Pest detected" : "Disease detected"}
                        </span>
                    )}
                </div>
                <h2 className="text-3xl font-extrabold text-ink">
                    {result.healthy ? "Healthy leaf" : result.disease}
                </h2>
                <div>
                    <div className="mb-1 flex justify-between text-sm text-muted">
                        <span>Model confidence</span>
                        <span className="font-semibold text-ink">{percent}%</span>
                    </div>
                    <div
                        className="h-2 overflow-hidden rounded-full bg-line"
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Model confidence"
                    >
                        <div
                            className={`h-full rounded-full ${lowConfidence ? "bg-amber-500" : "bg-brand"}`}
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                    {lowConfidence && (
                        <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                            Low confidence. A closer, well-lit photo of a single leaf
                            may give a more reliable result.
                        </p>
                    )}
                </div>
            </div>

            <Section title={result.healthy ? "Keep it healthy" : "What to do"}>
                {Object.entries(result.treatments).map(([title, text]) => (
                    <InfoItem key={title} title={title} text={text} />
                ))}
            </Section>

            {!result.healthy && (
                <Section title={isPest ? "About this pest" : "About this disease"}>
                    {Object.entries(result.descriptions).map(([key, text]) => (
                        <InfoItem
                            key={key}
                            title={DESCRIPTION_LABELS[key] ?? key}
                            text={text}
                        />
                    ))}
                </Section>
            )}

            <p className="text-xs text-muted">
                AgroGuard is a decision aid, not a diagnosis. For serious outbreaks,
                confirm with a local agricultural extension officer.
            </p>

            <div>
                <button type="button" className="button-secondary" onClick={onChooseAnother}>
                    Analyze another leaf
                </button>
            </div>
        </div>
    )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wide text-brand">{title}</h3>
            <div className="space-y-3">{children}</div>
        </section>
    )
}

function InfoItem({ title, text }: { title: string; text: string }) {
    return (
        <div className="rounded-xl border border-line bg-surface p-4">
            <p className="font-semibold capitalize text-ink">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
        </div>
    )
}
