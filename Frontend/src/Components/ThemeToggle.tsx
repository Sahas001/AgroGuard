import { useEffect, useState } from "react"

function storedTheme(): string | null {
    try {
        return localStorage.getItem("theme")
    } catch {
        return null
    }
}

export default function ThemeToggle() {
    const [dark, setDark] = useState(() =>
        document.documentElement.classList.contains("dark")
    )

    // Follow the system setting until the user picks a theme.
    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)")
        const onChange = (e: MediaQueryListEvent) => {
            if (storedTheme()) return
            document.documentElement.classList.toggle("dark", e.matches)
            setDark(e.matches)
        }
        media.addEventListener("change", onChange)
        return () => media.removeEventListener("change", onChange)
    }, [])

    const toggle = () => {
        const next = !dark
        document.documentElement.classList.toggle("dark", next)
        setDark(next)
        try {
            localStorage.setItem("theme", next ? "dark" : "light")
        } catch {
            // Storage unavailable (private mode): theme lasts for this visit.
        }
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Light theme" : "Dark theme"}
            className="icon-button"
        >
            {dark ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="4.5" />
                    <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" />
                </svg>
            )}
        </button>
    )
}
