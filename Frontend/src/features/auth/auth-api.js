import { apiClient } from "@/lib/api-client"

export const login = (credentials) =>
    apiClient.post("/auth/login", credentials, { auth: false })

export const getCurrentUser = () => apiClient.get("/auth/me")
