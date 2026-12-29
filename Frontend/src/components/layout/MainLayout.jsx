import { Outlet } from "react-router-dom"
import Navbar from "./Navbar"

const MainLayout = () => (
    <div className="min-h-screen w-full overflow-x-hidden">
        <Navbar />
        <main className="pt-16">
            <Outlet />
        </main>
    </div>
)

export default MainLayout
