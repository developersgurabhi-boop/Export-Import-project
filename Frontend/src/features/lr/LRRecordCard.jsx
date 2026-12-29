import { useState } from "react";
import {
    ChevronDown,
    Info,
    MapPin,
    Truck,
    CalendarDays,
    UserRound,
    Phone,
    IndianRupee,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    BRANCH_OPTIONS,
    CARRIER_OPTIONS,
    CONSIGNEE_OPTIONS,
    LOCATION_OPTIONS,
    getOptionLabel,
} from "./lr-options";

const formatDate = (value) => {
    if (!value) return "N/A";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const LRRecordCard = ({ record, onCheckStatus, onHelp }) => {
    const [expanded, setExpanded] = useState(false);

    const branchName = getOptionLabel(BRANCH_OPTIONS, record.branchId);
    const consigneeName = getOptionLabel(CONSIGNEE_OPTIONS, record.consigneeId);
    const pickupLocation = getOptionLabel(LOCATION_OPTIONS, record.pickupLocation);
    const dropLocation = getOptionLabel(LOCATION_OPTIONS, record.dropLocation);

    return (
        <div className="group mb-3 rounded-xl border border-gray-200 bg-white p-3 transition-all duration-200 hover:border-gray-300 hover:shadow-md sm:p-4">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <input
                        type="checkbox"
                        aria-label="Select LR"
                        className="h-4 w-4 cursor-pointer accent-blue-600"
                    />

                    <span className="truncate text-sm font-semibold text-gray-700">
                        {branchName || "Branch N/A"}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        onClick={() => onCheckStatus?.(record)}
                        className="h-8 bg-orange-500 px-3 text-xs font-semibold text-white hover:bg-orange-600"
                    >
                        CHECK STATUS
                    </Button>

                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onHelp?.(record)}
                        className="h-8 border-gray-300 px-3 text-xs text-gray-700 hover:bg-gray-50"
                    >
                        Help
                    </Button>
                </div>
            </div>

            {/* Status */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {record.status || "Not Started"}
                </span>

                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                    Indent: {record.indentNumber || "N/A"}
                </span>
            </div>

            {/* Journey */}
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">

                {/* Vehicle */}
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-gray-800">
                        <Truck size={16} className="shrink-0 text-gray-500" />
                        <span className="truncate text-sm font-semibold">
                            {record.vehicleNo || "Vehicle N/A"}
                        </span>
                    </div>
                </div>

                {/* Journey indicator */}
                <div className="flex min-w-20 items-center">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <div className="h-px w-full bg-gray-300" />
                    <div className="h-2 w-2 rounded-full bg-red-400" />
                </div>

                {/* Destination */}
                <div className="min-w-0 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                        <MapPin size={15} className="shrink-0 text-gray-500" />
                        <span className="truncate text-sm font-semibold text-gray-800">
                            {dropLocation || "Drop Location"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Pickup and delivery dates */}
            <div className="mt-1 grid grid-cols-2 gap-3">
                <div>
                    <p className="truncate text-xs text-gray-500">
                        {pickupLocation || "Pickup Location"}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                        {formatDate(record.pickupDateTime)}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-gray-500">
                        {formatDate(record.deliveryDateTime)}
                    </p>
                </div>
            </div>

            {/* LR Number */}
            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                    className="flex min-w-0 items-center gap-2 text-left"
                >
                    <FileText size={15} className="shrink-0 text-blue-600" />

                    <span className="truncate text-sm font-semibold text-gray-800">
                        LR: {record.lrNumber || "Pending"}
                        {consigneeName && ` | ${consigneeName}`}
                    </span>

                    <ChevronDown
                        size={16}
                        className={`shrink-0 text-gray-500 transition-transform ${expanded ? "rotate-180" : ""
                            }`}
                    />
                </button>

                <Info size={16} className="shrink-0 text-gray-400" />
            </div>

            {/* Expanded details */}
            {expanded && (
                <div className="mt-3 grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail
                        icon={<UserRound size={14} />}
                        label="Driver"
                        value={record.driverName}
                    />

                    <Detail
                        icon={<Phone size={14} />}
                        label="Driver Mobile"
                        value={record.driverMobile}
                    />

                    <Detail
                        icon={<Truck size={14} />}
                        label="Carrier"
                        value={getOptionLabel(CARRIER_OPTIONS, record.carrier)}
                    />

                    <Detail
                        icon={<IndianRupee size={14} />}
                        label="Freight Charges"
                        value={record.freightCharges}
                    />

                    <Detail
                        icon={<FileText size={14} />}
                        label="Invoice Number"
                        value={record.invoiceNo}
                    />

                    <Detail
                        icon={<CalendarDays size={14} />}
                        label="Invoice Date"
                        value={formatDate(record.invoiceDate)}
                    />
                </div>
            )}
        </div>
    );
};

const Detail = ({ icon, label, value }) => (
    <div className="flex min-w-0 items-start gap-2">
        <span className="mt-0.5 text-gray-400">{icon}</span>
        <div className="min-w-0">
            <p className="text-[11px] text-gray-500">{label}</p>
            <p className="break-words text-xs font-medium text-gray-800">
                {value === 0 ? 0 : value || "N/A"}
            </p>
        </div>
    </div>
);

export default LRRecordCard;
