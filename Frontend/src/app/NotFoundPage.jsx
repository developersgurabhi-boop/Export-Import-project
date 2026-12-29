import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"

const NotFoundPage = () => (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link to="/" className={buttonVariants()}>
            Go to home
        </Link>
    </main>
)

export default NotFoundPage
