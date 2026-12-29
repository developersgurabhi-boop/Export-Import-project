import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "cn"

/** Labelled input with an optional control inside it, a hint and an error message. */
const LoginField = ({ id, label, error, hint, control, className, ...inputProps }) => {
    const message = error || hint
    const messageId = `${id}-message`

    return (
        <div>
            <Label htmlFor={id} className="mb-2">{label}</Label>
            <div className="relative">
                <Input
                    id={id}
                    name={id}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={message ? messageId : undefined}
                    className={cn(
                        "h-13 rounded-[10px] border-(--login-line) bg-white px-4 text-base text-(--login-ink) placeholder:text-(--login-ink-soft) hover:border-(--login-ink) focus-visible:border-(--login-blue) focus-visible:ring-(--login-blue)/20 aria-invalid:border-(--login-error) aria-invalid:ring-0 aria-invalid:focus-visible:ring-3 aria-invalid:focus-visible:ring-(--login-error)/25 md:text-base",
                        control && "pr-13",
                        className
                    )}
                    {...inputProps}
                />
                {control}
            </div>
            <p
                id={messageId}
                aria-live="polite"
                className={cn("text-sm", error ? "text-(--login-error)" : "text-(--login-ink-soft)")}
            >
                {message && <span className="login-message block pt-2">{message}</span>}
            </p>
        </div>
    )
}

export default LoginField
