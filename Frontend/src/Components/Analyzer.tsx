import { useCallback, useEffect, useRef, useState } from "react"
import { predictDisease, PredictError } from "../lib/api"
import { ACCEPTED_TYPES, MAX_UPLOAD_BYTES } from "../lib/crops"
import ResultPanel, { AnalysisState } from "./ResultPanel"

export default function Analyzer() {
    const inputRef = useRef<HTMLInputElement>(null)
    const requestRef = useRef<AbortController | null>(null)
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [dragging, setDragging] = useState(false)
    const [state, setState] = useState<AnalysisState>({ status: "idle" })

    const analyze = useCallback(async (image: File) => {
        requestRef.current?.abort()
        const controller = new AbortController()
        requestRef.current = controller

        setState({ status: "loading" })
        try {
            const result = await predictDisease(image, controller.signal)
            if (!controller.signal.aborted) setState({ status: "done", result })
        } catch (error) {
            if (controller.signal.aborted) return
            setState({
                status: "error",
                error:
                    error instanceof PredictError
                        ? error
                        : new PredictError("server", "Something went wrong."),
            })
        }
    }, [])

    const selectFile = useCallback(
        (selected: File | undefined | null) => {
            if (!selected) return
            const problem = !ACCEPTED_TYPES.includes(selected.type)
                ? "Please choose a JPG, PNG, WEBP or BMP image."
                : selected.size > MAX_UPLOAD_BYTES
                  ? "That image is larger than 10 MB. Please choose a smaller one."
                  : null
            if (problem) {
                requestRef.current?.abort()
                setFile(null)
                setState({
                    status: "error",
                    error: new PredictError("rejected", problem),
                })
                return
            }
            setFile(selected)
            analyze(selected)
        },
        [analyze]
    )

    // Preview URL for the selected file, released when it changes.
    useEffect(() => {
        if (!file) return setPreview(null)
        const url = URL.createObjectURL(file)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [file])

    // Allow pasting an image from the clipboard anywhere on the page.
    useEffect(() => {
        const onPaste = (e: ClipboardEvent) => {
            const item = Array.from(e.clipboardData?.files ?? []).find((f) =>
                f.type.startsWith("image/")
            )
            if (item) selectFile(item)
        }
        window.addEventListener("paste", onPaste)
        return () => window.removeEventListener("paste", onPaste)
    }, [selectFile])

    useEffect(() => () => requestRef.current?.abort(), [])

    const openPicker = () => inputRef.current?.click()

    return (
        <div className="grid overflow-clip rounded-3xl border border-line bg-card shadow-soft lg:grid-cols-2">
            <label
                className={`dropzone ${dragging ? "dropzone-active" : ""} ${preview ? "has-preview" : ""}`}
                onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    selectFile(e.dataTransfer.files[0])
                }}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={ACCEPTED_TYPES.join(",")}
                    className="sr-only"
                    onChange={(e) => {
                        selectFile(e.target.files?.[0])
                        e.target.value = ""
                    }}
                />
                {preview ? (
                    <>
                        <img
                            src={preview}
                            alt="Selected leaf"
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span className="change-photo">Change photo</span>
                    </>
                ) : (
                    <span className="flex flex-col items-center gap-3 px-6 text-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 stroke-current" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 16V4m0 0-4 4m4-4 4 4" />
                                <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                            </svg>
                        </span>
                        <span className="text-xl font-bold text-ink">
                            Upload a leaf photo
                        </span>
                        <span className="text-sm text-muted">
                            Click to choose, drag and drop, or paste an image.
                            <br />
                            JPG, PNG, WEBP or BMP, up to 10 MB.
                        </span>
                    </span>
                )}
            </label>

            <div className="min-h-[18rem] border-t border-line lg:border-l lg:border-t-0">
                <ResultPanel
                    state={state}
                    onRetry={() => file && analyze(file)}
                    onChooseAnother={openPicker}
                />
            </div>
        </div>
    )
}
