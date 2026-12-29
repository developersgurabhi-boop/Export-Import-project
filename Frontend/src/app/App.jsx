import { BrowserRouter, Route, Routes } from "react-router-dom"
import MainLayout from "@/components/layout/MainLayout"
import { Toaster } from "@/components/ui/sonner"
import AuthProvider from "@/features/auth/AuthProvider"
import LoginPage from "@/features/auth/LoginPage"
import ProtectedRoute from "@/features/auth/ProtectedRoute"
import BillPage from "@/features/bill/BillPage"
import ChallanPage from "@/features/challan/ChallanPage"
import HomePage from "@/features/home/HomePage"
import LRPage from "@/features/lr/LRPage"
import NotFoundPage from "./NotFoundPage"

const App = () => (
    <BrowserRouter>
        <AuthProvider>
            <Toaster position="top-center" richColors />
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/lr" element={<LRPage />} />
                        <Route path="/bill" element={<BillPage />} />
                        <Route path="/challan" element={<ChallanPage />} />
                    </Route>
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </AuthProvider>
    </BrowserRouter>
)

export default App
