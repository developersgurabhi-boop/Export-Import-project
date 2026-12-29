import { useCallback, useEffect, useMemo, useState } from "react"
import { setUnauthorizedHandler } from "@/lib/api-client"
import { clearAuthToken, getAuthToken, saveAuthToken } from "@/lib/auth-token"
import * as authApi from "./auth-api"
import { AuthContext } from "./auth-context"

const SIGNED_OUT = { status: "unauthenticated", user: null }
const LOADING = { status: "loading", user: null }

// status: "loading" | "authenticated" | "unauthenticated" | "error"
const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(() =>
        getAuthToken() ? LOADING : SIGNED_OUT
    )

    const logout = useCallback(() => {
        clearAuthToken()
        setSession(SIGNED_OUT)
    }, [])

    const login = useCallback(async ({ email, password, remember }) => {
        const { accessToken, user } = await authApi.login({ email, password })
        saveAuthToken(accessToken, { remember })
        setSession({ status: "authenticated", user })
    }, [])

    const retry = useCallback(() => setSession(LOADING), [])

    useEffect(() => {
        setUnauthorizedHandler(logout)
        return () => setUnauthorizedHandler(null)
    }, [logout])

    // Restore the session after a page reload.
    useEffect(() => {
        if (session.status !== "loading") return

        let ignore = false
        authApi
            .getCurrentUser()
            .then((user) => {
                if (!ignore) setSession({ status: "authenticated", user })
            })
            .catch((error) => {
                // A 401 has already signed the user out through the handler above.
                if (!ignore && error.status !== 401) {
                    setSession({ status: "error", user: null })
                }
            })

        return () => {
            ignore = true
        }
    }, [session.status])

    const value = useMemo(
        () => ({ ...session, login, logout, retry }),
        [session, login, logout, retry]
    )

    return <AuthContext value={value}>{children}</AuthContext>
}

export default AuthProvider
