
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

// Reusable Field Component
const Field = ({ label, required = false, children }) => (
    <div className="space-y-2">
        <Label>
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
        </Label>
        {children}
    </div>
);

// Reusable Select Component
const SelectField = ({
    name,
    label,
    required = false,
    options = [],
}) => (
    <Field label={label} required={required}>
        <select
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
    </Field>
);

// Reusable Section Component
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

const CreateLR = ({ onBack, onCreated }) => {

    // Submit LR

    const handleSubmitLr = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const payload = Object.fromEntries(formData.entries());

        payload.freightCharges = Number(payload.freightCharges || 0);

        payload.startWithoutTracking =
            formData.has("startWithoutTracking");

        console.log("LR Payload:", payload);

        try {
            // const response = await fetch("http://localhost:8080/api/lr", {
            //     method: "POST",
            //     headers: {
            //         "Content-Type": "application/json",
            //     },
            //     body: JSON.stringify(payload),
            // });

            // if (!response.ok) {
            //     const errorMessage = await response.text();
            //     throw new Error(errorMessage || "Failed to create LR");
            // }

            // const result = await response.json().catch(() => null);

            // console.log("LR Created:", result);
            // Pass the saved record back to LR.jsx
            onCreated({
                ...payload,
            });

            toast.success("LR created successfully!", {
                description: "Your LR has been saved.",
            });

            onBack();

        } catch (error) {
            console.error("Error:", error);

            toast.error("Failed to create LR", {
                description: error.message || "Please try again.",
            });
        }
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

            {/* Main Form */}
            <form onSubmit={handleSubmitLr} className="space-y-6">

                {/* 1. Branch & Route */}
                <Section title="Branch & Route">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            name="branchId"
                            label="Branch"
                            required
                            options={[
                                { label: "Main Branch", value: "branch-1" },
                                { label: "Kolkata Branch", value: "branch-2" },
                                { label: "Delhi Branch", value: "branch-3" },
                            ]}
                        />

                        <Field label="Route Name">
                            <Input
                                name="routeName"
                                placeholder="Enter route name"
                            />
                        </Field>

                        <Field label="Tags">
                            <Input
                                name="tags"
                                placeholder="Enter tags"
                            />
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
                            <Input
                                name="ewayBillNumber"
                                placeholder="Enter E-Way Bill Number"
                            />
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
                            name="consignorId"
                            label="Choose Consignor Details"
                            required
                            options={[
                                { label: "ABC Traders", value: "abc" },
                                { label: "XYZ Industries", value: "xyz" },
                                { label: "Demo Company", value: "demo" },
                            ]}
                        />

                        <SelectField
                            name="pickupLocation"
                            label="Pickup Location"
                            required
                            options={[
                                { label: "Kolkata", value: "kolkata" },
                                { label: "Delhi", value: "delhi" },
                                { label: "Mumbai", value: "mumbai" },
                            ]}
                        />

                    </div>

                    <div className="space-y-3 pt-2">

                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                            <Field label="Pickup Number">
                                <Input
                                    name="pickupNumber"
                                    placeholder="Enter pickup number"
                                />
                            </Field>

                            <Field label="Appointment Date">
                                <Input
                                    name="pickupAppointmentDate"
                                    type="date"
                                />
                            </Field>

                        </div>
                    </div>
                </Section>

                {/* 4. Consignee Details */}
                <Section title="Consignee Details">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            name="consigneeId"
                            label="Choose Consignee"
                            required
                            options={[
                                { label: "Customer A", value: "customer-a" },
                                { label: "Customer B", value: "customer-b" },
                                { label: "Customer C", value: "customer-c" },
                            ]}
                        />

                        <SelectField
                            name="dropLocation"
                            label="Drop Location"
                            required
                            options={[
                                { label: "Kolkata", value: "kolkata" },
                                { label: "Delhi", value: "delhi" },
                                { label: "Mumbai", value: "mumbai" },
                            ]}
                        />

                    </div>

                    <div className="space-y-3 pt-2">

                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                            <Field label="Appointment Number">
                                <Input
                                    name="appointmentNumber"
                                    placeholder="Enter appointment number"
                                />
                            </Field>

                            <Field label="Appointment Date">
                                <Input
                                    name="appointmentDate"
                                    type="date"
                                />
                            </Field>

                        </div>
                    </div>
                </Section>

                {/* 5. Freight Charges */}
                <Section title="Freight Charges (Revenue)">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <Field label="Freight Charges (INR)">
                            <Input
                                name="freightCharges"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="₹ 0.00"
                            />
                        </Field>

                    </div>
                </Section>

                {/* 6. Invoice Details */}
                <Section title="Consignment - 1">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <Field label="Invoice No">
                            <Input
                                name="invoiceNo"
                                placeholder="Enter invoice number"
                            />
                        </Field>

                        <Field label="Invoice Date">
                            <Input
                                name="invoiceDate"
                                type="date"
                            />
                        </Field>

                        <Field label="E-Way Bill Number">
                            <Input
                                name="invoiceEwayBillNumber"
                                placeholder="Enter E-Way Bill Number"
                            />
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
                            <Input
                                name="pickupDateTime"
                                type="datetime-local"
                                required
                            />
                        </Field>

                        <Field label="Delivery Date & Time" required>
                            <Input
                                name="deliveryDateTime"
                                type="datetime-local"
                                required
                            />
                        </Field>

                        <Field label="Loading Date & Time">
                            <Input
                                name="loadingDateTime"
                                type="datetime-local"
                            />
                        </Field>

                        <Field label="Unloading Date & Time">
                            <Input
                                name="unloadingDateTime"
                                type="datetime-local"
                            />
                        </Field>

                        <Field label="Vehicle No.">
                            <Input
                                name="vehicleNo"
                                placeholder="Enter vehicle number"
                            />
                        </Field>

                        <Field label="Driver Name">
                            <Input
                                name="driverName"
                                placeholder="Enter driver name"
                            />
                        </Field>

                        <Field label="Driver Mobile No.">
                            <Input
                                name="driverMobile"
                                type="tel"
                                placeholder="Enter mobile number"
                            />
                        </Field>

                        <SelectField
                            name="carrier"
                            label="Carrier"
                            options={[
                                { label: "Carrier A", value: "carrier-a" },
                                { label: "Carrier B", value: "carrier-b" },
                                { label: "Carrier C", value: "carrier-c" },
                            ]}
                        />

                    </div>

                    <div className="flex items-center gap-2 pt-2">

                        <input
                            name="startWithoutTracking"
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
