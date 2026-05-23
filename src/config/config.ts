// Central API configuration
// Set VITE_API_BASE_URL in .env.local for local dev (defaults to localhost:8080)
// Set VITE_API_BASE_URL in .env.production for Firebase deployment

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';