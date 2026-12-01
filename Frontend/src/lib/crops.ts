// What the deployed model can recognise. Keep in sync with the model's classes
// (Backend/models/best.pt) and Backend/data/disease_treatments.json.
export type Crop = {
    name: string
    emoji: string
    conditions: string[]
}

export const SUPPORTED_CROPS: Crop[] = [
    {
        name: "Corn",
        emoji: "🌽",
        conditions: ["Common Rust", "Gray Leaf Spot", "Northern Leaf Blight"],
    },
    {
        name: "Potato",
        emoji: "🥔",
        conditions: ["Early Blight", "Late Blight"],
    },
    {
        name: "Rice",
        emoji: "🌾",
        conditions: ["Brown Spot", "Leaf Blast", "Hispa (pest)"],
    },
    {
        name: "Wheat",
        emoji: "🌿",
        conditions: ["Brown Rust", "Yellow Rust"],
    },
]

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/bmp"]
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
