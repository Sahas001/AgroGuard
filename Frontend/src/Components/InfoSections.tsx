import { SUPPORTED_CROPS } from "../lib/crops"
import { REPO_URL } from "./Header"

export function SupportedCrops() {
    return (
        <section aria-labelledby="crops-heading" className="space-y-5">
            <div>
                <h2 id="crops-heading" className="text-2xl font-bold text-ink">
                    What AgroGuard can detect
                </h2>
                <p className="mt-1 text-muted">
                    Four crops, ten conditions, and healthy leaves for each crop.
                </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SUPPORTED_CROPS.map((crop) => (
                    <li key={crop.name} className="rounded-2xl border border-line bg-card p-5">
                        <p className="flex items-center gap-2 text-lg font-bold text-ink">
                            <span aria-hidden="true" className="text-2xl">
                                {crop.emoji}
                            </span>
                            {crop.name}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-sm text-muted">
                            {crop.conditions.map((condition) => (
                                <li key={condition} className="flex gap-2">
                                    <span aria-hidden="true" className="text-brand">•</span>
                                    {condition}
                                </li>
                            ))}
                            <li className="flex gap-2">
                                <span aria-hidden="true" className="text-brand">•</span>
                                Healthy
                            </li>
                        </ul>
                    </li>
                ))}
            </ul>
        </section>
    )
}

const STEPS = [
    {
        title: "Upload a photo",
        text: "Take or choose a clear, close-up photo of a single leaf.",
    },
    {
        title: "The model analyzes it",
        text: "A YOLOv8 image classifier trained on about 10,000 labelled leaf images identifies the crop and its condition.",
    },
    {
        title: "Get guidance",
        text: "See the likely disease, its symptoms and causes, and recommended prevention and treatment steps.",
    },
]

export function HowItWorks() {
    return (
        <section aria-labelledby="how-heading" className="space-y-5">
            <h2 id="how-heading" className="text-2xl font-bold text-ink">
                How it works
            </h2>
            <ol className="grid gap-4 md:grid-cols-3">
                {STEPS.map((step, index) => (
                    <li key={step.title} className="rounded-2xl border border-line bg-card p-5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                            {index + 1}
                        </span>
                        <p className="mt-3 font-bold text-ink">{step.title}</p>
                        <p className="mt-1 text-sm text-muted">{step.text}</p>
                    </li>
                ))}
            </ol>
        </section>
    )
}

export function Footer() {
    return (
        <footer className="border-t border-line">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p>
                    AgroGuard: a final-year B.E. Computer project, United Technical
                    College, Pokhara University (2024).
                </p>
                <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand hover:underline"
                >
                    View source on GitHub
                </a>
            </div>
        </footer>
    )
}
