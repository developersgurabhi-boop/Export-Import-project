import { useState } from "react"
import { Link } from "react-router-dom"
import { LogOut, Menu, Package2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { useAuth } from "@/features/auth/auth-context"
import UserMenu from "./UserMenu"

const NAV_LINKS = [
    { name: "LR", href: "/lr" },
    { name: "Bill", href: "/bill" },
    { name: "Challan", href: "/challan" },
]

const Navbar = () => {
    const { user, logout } = useAuth()
    const [open, setOpen] = useState(false)

    return (
        <nav className="fixed top-0 z-40 w-full border-b bg-background">
            <div className="container mx-auto flex h-14 items-center justify-between px-4">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <Package2 className="h-7 w-7" />
                    <span className="text-xl font-bold">Store</span>
                </Link>

                {/* Desktop navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    {NAV_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            to={link.href}
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                <div className="hidden md:block">
                    <UserMenu user={user} onLogout={logout} />
                </div>

                {/* Mobile navigation */}
                <div className="md:hidden">
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger render={<Button variant="outline" size="icon" />}>
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Open menu</span>
                        </SheetTrigger>

                        <SheetContent side="right">
                            <SheetHeader>
                                <SheetTitle>Menu</SheetTitle>
                            </SheetHeader>

                            <div className="flex flex-col gap-6 px-4">
                                {NAV_LINKS.map((link) => (
                                    <Link
                                        key={link.href}
                                        to={link.href}
                                        onClick={() => setOpen(false)}
                                        className="text-base font-medium"
                                    >
                                        {link.name}
                                    </Link>
                                ))}

                                <Button
                                    variant="destructive"
                                    className="w-full justify-start gap-2"
                                    onClick={logout}
                                >
                                    <LogOut className="size-4" />
                                    Logout
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>

            </div>
        </nav>
    )
}

export default Navbar
