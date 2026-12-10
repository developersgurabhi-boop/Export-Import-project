
import { useState } from "react";
import { Button } from "@/components/ui/button";
import LRRecordCard from "./LRRecordCard";
import CreateLR from "../CreateLR";

const LR = () => {
    const [showForm, setShowForm] = useState(false);
    const [records, setRecords] = useState([]);

    const handleLRCreated = (newRecord) => {
        setRecords((prev) => [newRecord, ...prev]);
        setShowForm(false);
    };

    console.log('records', records);

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6">

            {showForm ? (
                <CreateLR
                    onBack={() => setShowForm(false)}
                    onCreated={handleLRCreated}
                />
            ) : (
                <>
                    {/* Header */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-2xl font-semibold">LR Records</h1>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowForm(true)}
                            className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                        >
                            Generate LR
                        </Button>
                    </div>

                    {/* Records */}
                    {records.length > 0 ? (
                        records.map((record, index) => (
                            <LRRecordCard
                                key={record.id || index}
                                record={record}
                                onCheckStatus={(item) =>
                                    console.log("Check status:", item)
                                }
                                onHelp={(item) =>
                                    console.log("Help:", item)
                                }
                            />
                        ))
                    ) : (
                        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
                            No LR records available. Click Generate LR to create one.
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default LR;
