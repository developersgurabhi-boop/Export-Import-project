
import { Button } from "@/components/ui/button";

const LRList = ({ onCreate }) => {
    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold">LR Records</h1>

                <Button
                    variant="outline"
                    onClick={onCreate}
                    className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                >
                    + Generate LR
                </Button>
            </div>

            <div className="rounded-lg border bg-background p-6 text-center">
                <p className="text-muted-foreground">
                    No LR records found.
                </p>
            </div>
        </div>
    );
};

export default LRList;
