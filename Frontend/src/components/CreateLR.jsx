
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Field = ({ label, required = false, children }) => (
    <div className="space-y-2">
        <Label>
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
        </Label>
        {children}
    </div>
);

const SelectField = ({ label, required = false, options = [] }) => (
    <Field label={label} required={required}>
        <select
            required={required}
            defaultValue=""
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
            <option value="" disabled>
                Select {label}
            </option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    </Field>
);

const Section = ({ title, description, children }) => (
    <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="border-b pb-3">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && (
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
        {children}
    </section>
);

const CreateLR = ({ onBack }) => {

    const handleSubmitLr = (e) => {
        e.preventDefault();

        // TODO: Connect your Create LR API here
        alert("LR form submitted successfully!");
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Generate LR</h1>
                    <p className="text-sm text-muted-foreground">
                        Enter the consignment and transportation details.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                >
                    Back to LR List
                </Button>
            </div>

            <form onSubmit={handleSubmitLr} className="space-y-6">

                {/* 1. Branch & Route */}
                <Section title="Branch & Route">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <Field label="Branch" required>
                            <select
                                required
                                defaultValue=""
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="" disabled>Select Branch</option>
                                <option value="branch-1">Main Branch</option>
                                <option value="branch-2">Kolkata Branch</option>
                                <option value="branch-3">Delhi Branch</option>
                            </select>
                        </Field>

                        <Field label="Route Name">
                            <Input placeholder="Enter route name" />
                        </Field>

                        <Field label="Tags">
                            <Input placeholder="Enter tags" />
                        </Field>
                    </div>
                </Section>

                {/* 2. Consignment Details */}
                <Section
                    title="Consignment Details"
                    description="Enter the E-Way Bill details for this consignment."
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="E-Way Bill Number">
                            <Input placeholder="Enter E-Way Bill Number" />
                        </Field>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        E-Way Bill fetching will be based on Sales Demo GSTIN:
                        <span className="ml-1 font-medium">
                            29AAECH3841H1ZI
                        </span>
                    </p>
                </Section>

                {/* 3. Consignor Details */}
                <Section title="Consignor Details">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            label="Choose Consignor Details"
                            required
                            options={["ABC Traders", "XYZ Industries", "Demo Company"]}
                        />

                        <SelectField
                            label="Pickup Location"
                            required
                            options={["Kolkata", "Delhi", "Mumbai"]}
                        />

                    </div>

                    <div className="space-y-3 pt-2">
                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <Field label="Pickup Number">
                                <Input placeholder="Enter pickup number" />
                            </Field>

                            <Field label="Appointment Date">
                                <Input type="date" />
                            </Field>
                        </div>
                    </div>
                </Section>

                {/* 4. Consignee Details */}
                <Section title="Consignee Details">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            label="Choose Consignee"
                            required
                            options={["Customer A", "Customer B", "Customer C"]}
                        />

                        <SelectField
                            label="Drop Location"
                            required
                            options={["Kolkata", "Delhi", "Mumbai"]}
                        />

                    </div>

                    <div className="space-y-3 pt-2">
                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <Field label="Appointment Number">
                                <Input placeholder="Enter appointment number" />
                            </Field>

                            <Field label="Appointment Date">
                                <Input type="date" />
                            </Field>
                        </div>
                    </div>
                </Section>

                {/* 5. Freight Charges */}
                <Section title="Freight Charges (Revenue)">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Field label="Freight Charges (INR)">
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="₹ 0.00"
                            />
                        </Field>
                    </div>
                </Section>

                {/* 6. Consignment / Invoice Details */}
                <Section title="Consignment - 1">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <Field label="Invoice No">
                            <Input placeholder="Enter invoice number" />
                        </Field>

                        <Field label="Invoice Date">
                            <Input type="date" />
                        </Field>

                        <Field label="E-Way Bill Number">
                            <Input placeholder="Enter E-Way Bill Number" />
                        </Field>

                    </div>

                    <p className="text-xs text-muted-foreground">
                        E-Way Bill fetching will be based on Sales Demo GSTIN:
                        <span className="ml-1 font-medium">
                            29AAECH3841H1ZI
                        </span>
                    </p>
                </Section>

                {/* 7. Transportation Details */}
                <Section title="Transportation & Tracking Details">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <Field label="Pickup Date & Time" required>
                            <Input type="datetime-local" required />
                        </Field>

                        <Field label="Delivery Date & Time" required>
                            <Input type="datetime-local" required />
                        </Field>

                        <Field label="Loading Date & Time">
                            <Input type="datetime-local" />
                        </Field>

                        <Field label="Unloading Date & Time">
                            <Input type="datetime-local" />
                        </Field>

                        <Field label="Vehicle No.">
                            <Input placeholder="Enter vehicle number" />
                        </Field>

                        <Field label="Driver Name">
                            <Input placeholder="Enter driver name" />
                        </Field>

                        <Field label="Driver Mobile No.">
                            <Input
                                type="tel"
                                placeholder="Enter mobile number"
                            />
                        </Field>

                        <SelectField
                            label="Carrier"
                            options={["Carrier A", "Carrier B", "Carrier C"]}
                        />

                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <input
                            id="withoutTracking"
                            type="checkbox"
                            className="h-4 w-4 accent-blue-600"
                        />
                        <Label
                            htmlFor="withoutTracking"
                            className="cursor-pointer font-normal"
                        >
                            Start Without Tracking
                        </Label>
                    </div>
                </Section>

                {/* Form Actions */}
                <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onBack}
                    >
                        Cancel
                    </Button>

                    <Button type="submit">
                        Save LR
                    </Button>
                </div>

            </form>
        </div>
    );
};

export default CreateLR;
