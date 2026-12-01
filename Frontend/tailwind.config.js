/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    darkMode: "class",
    theme: {
        extend: {
            // Semantic colors; values live in src/styles/tailwindcss.css
            // and switch with the .dark class.
            colors: {
                brand: token("brand"),
                ink: token("ink"),
                muted: token("muted"),
                line: token("line"),
                surface: token("surface"),
                card: token("card"),
            },
            boxShadow: {
                soft: "0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px rgb(0 0 0 / 0.06)",
            },
        },
    },
    plugins: [],
}
