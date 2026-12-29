import { Navigate, Outlet, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuth } from "./auth-context"

const ProtectedRoute = () => {
    const { status, retry } = useAuth()
    const location = useLocation()

    if (status === "loading") {
        return (
            <div role="status" className="flex min-h-screen items-center justify-center text-muted-foreground">
                Loading...
            </div>
        )
    }

    if (status === "error") {
        return (
            <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p>Unable to reach the server.</p>
                <Button onClick={retry}>Try again</Button>
            </div>
        )
    }

    if (status !== "authenticated") {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    return <Outlet />
}

export default ProtectedRoute
