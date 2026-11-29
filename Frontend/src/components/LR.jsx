import { useEffect, useState } from "react";
import CreateLR from "./CreateLR";
import LRList from "./LRList";


export const LR = () => {
    const [showForm, setShowForm] = useState(false);
    const [LRS, setLRS] = useState([]);

    /*will fetch all LRs from DB*/
    useEffect(() => {

    }, []);

    return (
        <div className="min-h-screen w-full p-3 sm:p-6">

            {showForm ? (
                <CreateLR onBack={() => setShowForm(false)} />
            ) : (
                <LRList onCreate={() => setShowForm(true)} />
            )}

        </div>
    )
}

export default LR