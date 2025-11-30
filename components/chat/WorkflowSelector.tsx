"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Search } from "lucide-react";

interface Workflow {
    id: string;
    name: string;
    description?: string;
}

interface Props {
    show: boolean;
    filter: string;
    onSelect: (workflow: Workflow) => void;
}

export default function WorkflowSelector({ show, filter, onSelect }: Props) {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show) {
            loadWorkflows();
        }
    }, [show]);

    const loadWorkflows = async () => {
        setLoading(true);
        try {
            const data = await api.get("/api/chat/workflows");
            setWorkflows(data);
        } catch (error) {
            console.error("Failed to load workflows", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredWorkflows = workflows.filter(w =>
        w.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (!show) return null;

    return (
        <div className="absolute bottom-full left-0 right-0 mb-2 max-h-64 overflow-y-auto glass-panel rounded-lg border border-slate-200 shadow-xl bg-white/90">
            {loading ? (
                <div className="p-4 text-center text-slate-400">
                    <Search className="animate-spin mx-auto mb-2" size={20} />
                    Loading workflows...
                </div>
            ) : filteredWorkflows.length === 0 ? (
                <div className="p-4 text-center text-slate-500">
                    {filter ? `No workflows matching "${filter}"` : "No workflows available"}
                </div>
            ) : (
                <div className="py-2">
                    {filteredWorkflows.map((workflow) => (
                        <div
                            key={workflow.id}
                            onClick={() => onSelect(workflow)}
                            className="px-4 py-3 hover:bg-slate-100 cursor-pointer transition-colors"
                        >
                            <div className="font-semibold text-slate-900">{workflow.name}</div>
                            {workflow.description && (
                                <div className="text-sm text-slate-500 mt-1">{workflow.description}</div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
