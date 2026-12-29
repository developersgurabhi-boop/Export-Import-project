import { useEffect, useRef, useState } from "react"
import { CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import LoginField from "./LoginField"

const FOCUS_RING = "outline-none focus-visible:ring-3 focus-visible:ring-(--login-blue)/40"

const getEmailError = (input) => {
    if (!input.value.trim()) return "Enter your email address."
    if (!input.validity.valid) return "Enter a full email address, like name@example.com."
    return ""
}

const getPasswordError = (input) => (input.value ? "" : "Enter your password.")

/** `onSubmit` receives the credentials and rejects with an ApiError when login fails. */
const LoginForm = ({ onSubmit, submitting }) => {
    const emailRef = useRef(null)
    const passwordRef = useRef(null)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [remember, setRemember] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [capsLock, setCapsLock] = useState(false)
    const [showHelp, setShowHelp] = useState(false)
    const [fieldErrors, setFieldErrors] = useState({})
    const [formError, setFormError] = useState("")

    // On touch screens this would open the keyboard over the page.
    useEffect(() => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            emailRef.current.focus({ preventScroll: true })
        }
    }, [])

    const clearError = (field) => {
        setFieldErrors((errors) => ({ ...errors, [field]: "" }))
        setFormError("")
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (submitting) return

        const errors = {
            email: getEmailError(emailRef.current),
            password: getPasswordError(passwordRef.current),
        }
        setFieldErrors(errors)
        setFormError("")
        if (errors.email) return emailRef.current.focus()
        if (errors.password) return passwordRef.current.focus()

        try {
            await onSubmit({ email: email.trim(), password, remember })
        } catch (error) {
            setFormError(error.message)
            if (error.status === 401) passwordRef.current?.select()
        }
    }

    const trackCapsLock = (e) => setCapsLock(e.getModifierState?.("CapsLock") ?? false)

    const EyeIcon = showPassword ? EyeOff : Eye

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <LoginField
                ref={emailRef}
                id="email"
                type="email"
                label="Email address"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                error={fieldErrors.email}
                onChange={(e) => {
                    setEmail(e.target.value)
                    clearError("email")
                }}
            />

            <LoginField
                ref={passwordRef}
                id="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                autoComplete="current-password"
                required
                value={password}
                error={fieldErrors.password}
                hint={capsLock ? "Caps Lock is on." : ""}
                onChange={(e) => {
                    setPassword(e.target.value)
                    clearError("password")
                }}
                onKeyDown={trackCapsLock}
                onKeyUp={trackCapsLock}
                onBlur={() => setCapsLock(false)}
                control={
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className={`absolute inset-y-0 right-0 flex w-13 items-center justify-center rounded-[10px] text-(--login-ink-soft) hover:text-(--login-ink) ${FOCUS_RING}`}
                    >
                        <EyeIcon className="size-5" aria-hidden="true" />
                    </button>
                }
            />

            <div>
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                    <Label htmlFor="remember" className="min-h-11 cursor-pointer gap-2.5 font-normal">
                        <input
                            id="remember"
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className={`size-4.5 rounded-sm accent-(--login-blue) ${FOCUS_RING}`}
                        />
                        Remember me
                    </Label>
                    <button
                        type="button"
                        aria-expanded={showHelp}
                        aria-controls="password-help"
                        onClick={() => setShowHelp(!showHelp)}
                        className={`min-h-11 rounded-md text-sm font-medium text-(--login-blue) underline-offset-4 hover:underline ${FOCUS_RING}`}
                    >
                        Forgot password?
                    </button>
                </div>
                <div id="password-help" role="status">
                    {showHelp && (
                        <p className="login-message mt-1 rounded-[10px] bg-[#eceffe] px-4 py-3 text-sm leading-relaxed">
                            Passwords can’t be reset from this page. Contact your
                            administrator to get back into your account.
                        </p>
                    )}
                </div>
            </div>

            {formError && (
                <div
                    role="alert"
                    className="login-message flex items-start gap-2.5 rounded-[10px] bg-[#fdecee] px-4 py-3 text-sm font-medium text-(--login-error)"
                >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {formError}
                </div>
            )}

            <Button
                type="submit"
                disabled={submitting}
                focusableWhenDisabled
                className="h-13 w-full gap-2.5 rounded-[10px] bg-(--login-blue) text-base font-semibold text-white hover:bg-(--login-blue-deep) focus-visible:ring-(--login-blue)/40 aria-disabled:cursor-progress aria-disabled:bg-(--login-blue-deep)"
            >
                {submitting && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                {submitting ? "Logging in…" : "Log in"}
            </Button>
        </form>
    )
}

export default LoginForm
