"use client";

import { useState, useEffect } from "react";

interface Workflow {
    id: string;
    name: string;
    description: string;
    steps: any[];
}

export default function WorkflowsPage() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [newWorkflowName, setNewWorkflowName] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchWorkflows();
    }, []);

    const fetchWorkflows = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/workflows");
            const data = await res.json();
            setWorkflows(data);
        } catch (error) {
            console.error("Failed to fetch workflows", error);
        }
    };

    const createWorkflow = async () => {
        if (!newWorkflowName.trim()) return;
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8080/api/workflows", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: newWorkflowName,
                    description: "Created via UI",
                    steps: [],
                }),
            });
            const newWorkflow = await res.json();
            setWorkflows([...workflows, newWorkflow]);
            setNewWorkflowName("");
        } catch (error) {
            console.error("Failed to create workflow", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white font-sans p-8">
            <header className="flex justify-between items-center mb-12">
                <h1 className="text-4xl font-bold text-gradient">Workflows</h1>
                <a href="/" className="text-gray-400 hover:text-white transition-colors">Back to Home</a>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Create New Workflow Panel */}
                <div className="glass-panel p-8 rounded-2xl h-fit">
                    <h2 className="text-xl font-semibold mb-6">Create New Workflow</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Workflow Name</label>
                            <input
                                type="text"
                                value={newWorkflowName}
                                onChange={(e) => setNewWorkflowName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                placeholder="e.g., Data Processing Pipeline"
                            />
                        </div>
                        <button
                            onClick={createWorkflow}
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                        >
                            {loading ? "Creating..." : "Create Workflow"}
                        </button>
                    </div>
                </div>

                {/* Workflow List */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-semibold mb-4">Your Workflows</h2>
                    {workflows.length === 0 ? (
                        <div className="text-gray-500 italic">No workflows found. Create one to get started.</div>
                    ) : (
                        workflows.map((wf) => (
                            <div key={wf.id} className="glass-panel p-6 rounded-xl hover:bg-white/5 transition-colors flex justify-between items-center group">
                                <div>
                                    <h3 className="text-lg font-medium text-white group-hover:text-purple-400 transition-colors">{wf.name}</h3>
                                    <p className="text-sm text-gray-400">{wf.description}</p>
                                    <div className="mt-2 text-xs text-gray-500">ID: {wf.id}</div>
                                </div>
                                <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors">
                                    Edit
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
