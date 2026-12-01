import Analyzer from "./Components/Analyzer"
import Header from "./Components/Header"
import { Footer, HowItWorks, SupportedCrops } from "./Components/InfoSections"

export default function App() {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 space-y-14 px-4 py-8 sm:px-6 sm:py-12">
                <section className="space-y-6" aria-labelledby="hero-heading">
                    <div className="max-w-2xl space-y-3">
                        <h1
                            id="hero-heading"
                            className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
                        >
                            Spot crop diseases from a single leaf photo
                        </h1>
                        <p className="text-lg text-muted">
                            Upload a photo of a corn, potato, rice or wheat leaf.
                            AgroGuard identifies the disease and tells you how to treat
                            and prevent it.
                        </p>
                    </div>
                    <Analyzer />
                </section>
                <SupportedCrops />
                <HowItWorks />
            </main>
            <Footer />
        </div>
    )
}
