import { useId } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const FieldLabel = ({ htmlFor, required, children }) => (
    <Label htmlFor={htmlFor}>
        <span>
            {children}
            {required && <span className="ml-1 text-red-500">*</span>}
        </span>
    </Label>
)

export const TextField = ({ label, required = false, ...inputProps }) => {
    const id = useId()

    return (
        <div className="space-y-2">
            <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
            <Input id={id} required={required} {...inputProps} />
        </div>
    )
}

export const SelectField = ({ name, label, required = false, options = [] }) => {
    const id = useId()

    return (
        <div className="space-y-2">
            <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
            <select
                id={id}
                name={name}
                required={required}
                defaultValue=""
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
                <option value="" disabled>
                    Select {label}
                </option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    )
}
