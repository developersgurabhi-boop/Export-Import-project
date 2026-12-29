import { useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { COMPANY_NAME } from "@/config/brand"
import { useAuth } from "./auth-context"
import InterchangeScene from "./InterchangeScene"
import LoginForm from "./LoginForm"
import "./login.css"

const LoginPage = () => {
    const { status, login } = useAuth()
    const location = useLocation()
    const [submitting, setSubmitting] = useState(false)

    const handleLogin = async (credentials) => {
        setSubmitting(true)
        try {
            await login(credentials)
        } finally {
            setSubmitting(false)
        }
    }

    // Also runs right after a successful login.
    if (status === "authenticated") {
        return <Navigate to={location.state?.from ?? "/"} replace />
    }

    return (
        <div className="login-page">
            <InterchangeScene busy={submitting} />

            <main className="login-panel">
                <div className="mx-auto w-full max-w-104">
                    <h1 className="login-title">{COMPANY_NAME}</h1>
                    <p className="mt-4 mb-8 text-(--login-ink-soft)">
                        Log in to manage lorry receipts, bills and challans.
                    </p>
                    <LoginForm onSubmit={handleLogin} submitting={submitting} />
                </div>
            </main>
        </div>
    )
}

export default LoginPage
