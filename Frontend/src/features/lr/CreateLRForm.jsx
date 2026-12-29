import { toast } from "sonner";
import { SelectField, TextField } from "@/components/common/FormFields";
import FormSection from "@/components/common/FormSection";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    BRANCH_OPTIONS,
    CARRIER_OPTIONS,
    CONSIGNEE_OPTIONS,
    CONSIGNOR_OPTIONS,
    LOCATION_OPTIONS,
} from "./lr-options";

const EwayBillNote = () => (
    <p className="text-xs text-muted-foreground">
        E-Way Bill fetching will be based on Sales Demo GSTIN:
        <span className="ml-1 font-medium">29AAECH3841H1ZI</span>
    </p>
);

const CreateLRForm = ({ onBack, onCreated }) => {
    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const values = Object.fromEntries(formData.entries());

        // TODO: send to the API once the backend has an LR endpoint.
        onCreated({
            ...values,
            freightCharges: Number(values.freightCharges || 0),
            startWithoutTracking: formData.has("startWithoutTracking"),
        });

        toast.success("LR created successfully!");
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
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* 1. Branch & Route */}
                <FormSection title="Branch & Route">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            name="branchId"
                            label="Branch"
                            required
                            options={BRANCH_OPTIONS}
                        />

                        <TextField
                            label="Route Name"
                            name="routeName"
                            placeholder="Enter route name"
                        />

                        <TextField
                            label="Tags"
                            name="tags"
                            placeholder="Enter tags"
                        />

                    </div>
                </FormSection>

                {/* 2. Consignment Details */}
                <FormSection
                    title="Consignment Details"
                    description="Enter the E-Way Bill details for this consignment."
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        <TextField
                            label="E-Way Bill Number"
                            name="ewayBillNumber"
                            placeholder="Enter E-Way Bill Number"
                        />

                    </div>

                    <EwayBillNote />
                </FormSection>

                {/* 3. Consignor Details */}
                <FormSection title="Consignor Details">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            name="consignorId"
                            label="Choose Consignor Details"
                            required
                            options={CONSIGNOR_OPTIONS}
                        />

                        <SelectField
                            name="pickupLocation"
                            label="Pickup Location"
                            required
                            options={LOCATION_OPTIONS}
                        />

                    </div>

                    <div className="space-y-3 pt-2">

                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                            <TextField
                            label="Pickup Number"
                            name="pickupNumber"
                            placeholder="Enter pickup number"
                        />

                            <TextField
                            label="Appointment Date"
                            name="pickupAppointmentDate"
                            type="date"
                        />

                        </div>
                    </div>
                </FormSection>

                {/* 4. Consignee Details */}
                <FormSection title="Consignee Details">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <SelectField
                            name="consigneeId"
                            label="Choose Consignee"
                            required
                            options={CONSIGNEE_OPTIONS}
                        />

                        <SelectField
                            name="dropLocation"
                            label="Drop Location"
                            required
                            options={LOCATION_OPTIONS}
                        />

                    </div>

                    <div className="space-y-3 pt-2">

                        <h3 className="text-sm font-semibold">
                            Appointment Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                            <TextField
                            label="Appointment Number"
                            name="appointmentNumber"
                            placeholder="Enter appointment number"
                        />

                            <TextField
                            label="Appointment Date"
                            name="appointmentDate"
                            type="date"
                        />

                        </div>
                    </div>
                </FormSection>

                {/* 5. Freight Charges */}
                <FormSection title="Freight Charges (Revenue)">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <TextField
                            label="Freight Charges (INR)"
                            name="freightCharges"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="₹ 0.00"
                        />

                    </div>
                </FormSection>

                {/* 6. Invoice Details */}
                <FormSection title="Consignment - 1">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <TextField
                            label="Invoice No"
                            name="invoiceNo"
                            placeholder="Enter invoice number"
                        />

                        <TextField
                            label="Invoice Date"
                            name="invoiceDate"
                            type="date"
                        />

                        <TextField
                            label="E-Way Bill Number"
                            name="invoiceEwayBillNumber"
                            placeholder="Enter E-Way Bill Number"
                        />

                    </div>

                    <EwayBillNote />
                </FormSection>

                {/* 7. Transportation Details */}
                <FormSection title="Transportation & Tracking Details">

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                        <TextField
                            label="Pickup Date & Time"
                            name="pickupDateTime"
                            type="datetime-local"
                            required
                        />

                        <TextField
                            label="Delivery Date & Time"
                            name="deliveryDateTime"
                            type="datetime-local"
                            required
                        />

                        <TextField
                            label="Loading Date & Time"
                            name="loadingDateTime"
                            type="datetime-local"
                        />

                        <TextField
                            label="Unloading Date & Time"
                            name="unloadingDateTime"
                            type="datetime-local"
                        />

                        <TextField
                            label="Vehicle No."
                            name="vehicleNo"
                            placeholder="Enter vehicle number"
                        />

                        <TextField
                            label="Driver Name"
                            name="driverName"
                            placeholder="Enter driver name"
                        />

                        <TextField
                            label="Driver Mobile No."
                            name="driverMobile"
                            type="tel"
                            placeholder="Enter mobile number"
                        />

                        <SelectField
                            name="carrier"
                            label="Carrier"
                            options={CARRIER_OPTIONS}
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
                </FormSection>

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

export default CreateLRForm;
