// Placeholder master data. Replace with API data once the backend provides these endpoints.
export const BRANCH_OPTIONS = [
    { label: "Main Branch", value: "branch-1" },
    { label: "Kolkata Branch", value: "branch-2" },
    { label: "Delhi Branch", value: "branch-3" },
]

export const CONSIGNOR_OPTIONS = [
    { label: "ABC Traders", value: "abc" },
    { label: "XYZ Industries", value: "xyz" },
    { label: "Demo Company", value: "demo" },
]

export const CONSIGNEE_OPTIONS = [
    { label: "Customer A", value: "customer-a" },
    { label: "Customer B", value: "customer-b" },
    { label: "Customer C", value: "customer-c" },
]

export const LOCATION_OPTIONS = [
    { label: "Kolkata", value: "kolkata" },
    { label: "Delhi", value: "delhi" },
    { label: "Mumbai", value: "mumbai" },
]

export const CARRIER_OPTIONS = [
    { label: "Carrier A", value: "carrier-a" },
    { label: "Carrier B", value: "carrier-b" },
    { label: "Carrier C", value: "carrier-c" },
]

export const getOptionLabel = (options, value) =>
    options.find((option) => option.value === value)?.label
