// In development, requests go to the Vite dev server, which proxies /api (see vite.config.js).
const DEFAULT_API_BASE_URL = import.meta.env.DEV
    ? "/api/v1"
    : "https://api.singhroadlinks.com/api/v1"

export const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, "")
