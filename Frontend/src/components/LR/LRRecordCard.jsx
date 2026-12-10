
import { useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

const LRRecordCard = ({
    record,
    onCheckStatus,
    onHelp,
}) => {
    const [expanded, setExpanded] = useState(false);

    const formatDate = (value) => {
        if (!value) return "N/A";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    return (
        <div className="mb-4 rounded-2xl border bg-white p-4 shadow-sm">
            {/* Top section */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <input type="checkbox" className="h-5 w-5 cursor-pointer" />

                <span className="text-lg font-medium">
                    {record.branchName || "Sales Demo"}
                </span>

                <Button
                    onClick={() => onCheckStatus?.(record)}
                    className="bg-orange-500 text-white shadow-md hover:bg-orange-600"
                >
                    CHECK STATUS
                </Button>

                <Button
                    variant="outline"
                    onClick={() => onHelp?.(record)}
                    className="border-2 border-blue-800 text-blue-800"
                >
                    Help
                </Button>
            </div>

            {/* Status and indent */}
            <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="rounded-full border-2 border-green-500 px-3 py-0.5 font-semibold text-green-500">
                    {record.status || "Not Started"}
                </span>

                <span className="rounded-full border-2 border-blue-900 px-3 py-0.5 font-semibold text-blue-900">
                    Indent: {record.indentNumber || "N/A"}
                </span>
            </div>

            {/* Journey details */}
            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_1fr_1.5fr]">
                <div>
                    <p className="text-xl font-medium">
                        {record.vehicleNo || "Vehicle N/A"}
                    </p>
                </div>

                <div>
                    <p className="font-medium">
                        {record.pickupLocation || "Pickup Location"}
                    </p>
                    <p className="text-sm text-gray-500">
                        {formatDate(record.pickupDateTime)}
                    </p>
                </div>

                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="font-medium">
                            {record.dropLocation || "Drop Location"}
                        </p>
                        <p className="text-sm text-gray-500">
                            {formatDate(record.deliveryDateTime)}
                        </p>
                    </div>

                    <Info className="mt-1 h-5 w-5 shrink-0 text-gray-400" />
                </div>
            </div>

            {/* LR details */}
            <div className="mt-4">
                <button
                    type="button"
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-2 text-left text-lg font-medium"
                >
                    LR: {record.lrNumber || "Pending"}
                    {record.consigneeName && ` | ${record.consigneeName}`}
                    <ChevronDown
                        className={`h-5 w-5 text-blue-900 transition-transform ${expanded ? "rotate-180" : ""
                            }`}
                    />
                </button>

                {expanded && (
                    <div className="mt-3 grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 sm:grid-cols-2">
                        <p>
                            <strong>Driver:</strong> {record.driverName || "N/A"}
                        </p>
                        <p>
                            <strong>Driver Mobile:</strong> {record.driverMobile || "N/A"}
                        </p>
                        <p>
                            <strong>Carrier:</strong> {record.carrier || "N/A"}
                        </p>
                        <p>
                            <strong>Freight Charges:</strong> ₹{record.freightCharges || 0}
                        </p>
                        <p>
                            <strong>Invoice No:</strong> {record.invoiceNo || "N/A"}
                        </p>
                        <p>
                            <strong>Invoice Date:</strong> {formatDate(record.invoiceDate)}
                        </p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default LRRecordCard;
