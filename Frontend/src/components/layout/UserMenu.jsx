import { Menu } from "@base-ui/react/menu"
import { LogOut, UserCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

const UserMenu = ({ user, onLogout }) => (
    <Menu.Root>
        <Menu.Trigger render={<Button variant="ghost" className="gap-2" />}>
            <UserCircle className="size-6" />
            {user.fullName || "My Account"}
        </Menu.Trigger>
        <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={8} className="z-50">
                <Menu.Popup className="w-44 rounded-md border bg-background p-2 shadow-lg outline-none">
                    <Menu.Item
                        onClick={onLogout}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-sm font-medium outline-none data-highlighted:bg-muted"
                    >
                        <LogOut className="size-4" />
                        Logout
                    </Menu.Item>
                </Menu.Popup>
            </Menu.Positioner>
        </Menu.Portal>
    </Menu.Root>
)

export default UserMenu
